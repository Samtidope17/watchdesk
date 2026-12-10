// Cross-tenant tests against a real local Supabase (database, auth, storage): `npm run test:db`.
// Dealer A and dealer B each have a shop. B must not read, change, sell, void or upload into A's shop.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { saleProfit } from "../../src/lib/watch";

const url = process.env.API_URL!;
const publishable = process.env.PUBLISHABLE_KEY!;
const secret = process.env.SECRET_KEY!; // test-only admin key for the local stack; never used by the app
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = () => createClient(url, secret, opts);
const run = Date.now().toString(36);

async function dealer(name: string) {
  const email = `${name}-${run}@example.test`;
  const { data, error } = await admin().auth.admin.createUser({ email, password: "correct-horse-9", email_confirm: true });
  if (error) throw error;
  const client = createClient(url, publishable, opts);
  const { error: e2 } = await client.auth.signInWithPassword({ email, password: "correct-horse-9" });
  if (e2) throw e2;
  return { client, userId: data.user.id };
}

async function addWatch(c: SupabaseClient, workspace_id: string, extra: Record<string, unknown> = {}) {
  const { data, error } = await c.from("watches")
    .insert({ workspace_id, brand: "Rolex", model: "Submariner", purchase_cost_cents: 61_500_000, other_costs_cents: 150_000, asking_cents: 72_500_000, ...extra })
    .select().single();
  if (error) throw error;
  return data;
}

const jpeg = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: "image/jpeg" });

describe.skipIf(!url)("tenant isolation", () => {
  let a: SupabaseClient, b: SupabaseClient, staff: SupabaseClient, anon: SupabaseClient;
  let wsA: string, wsB: string, watchA: { id: string }, saleA: string, photoPath: string;

  beforeAll(async () => {
    const [da, db, ds] = await Promise.all([dealer("a"), dealer("b"), dealer("staff")]);
    a = da.client; b = db.client; staff = ds.client;
    anon = createClient(url, publishable, opts);
    wsA = (await a.rpc("create_workspace", { p_name: "Shop A" })).data;
    wsB = (await b.rpc("create_workspace", { p_name: "Shop B" })).data;
    expect(wsA).toBeTruthy();
    expect(wsB).toBeTruthy();
    // Members are added by invitation later; for now the test adds a staff member to A directly.
    const { error } = await admin().from("workspace_members").insert({ workspace_id: wsA, user_id: ds.userId, role: "staff" });
    if (error) throw error;

    watchA = await addWatch(a, wsA);
    await a.from("watch_serials").insert({ watch_id: watchA.id, workspace_id: wsA, serial: "SERIAL-A" });
    photoPath = `${wsA}/${watchA.id}/p.jpg`;
    expect((await a.storage.from("watch-photos").upload(photoPath, jpeg)).error).toBeNull();
    expect((await a.from("watch_photos").insert({ workspace_id: wsA, watch_id: watchA.id, path: photoPath })).error).toBeNull();
    const sold = await addWatch(a, wsA, { model: "Datejust" });
    const { data, error: e2 } = await a.rpc("record_sale", { p_watch_id: sold.id, p_buyer_name: "Joel", p_price_cents: 80_000_000 });
    if (e2) throw e2;
    saleA = data;
  });

  it("B sees none of A's shop, members, watches, serials, photos or sales", async () => {
    for (const table of ["workspaces", "workspace_members", "watches", "watch_serials", "watch_photos", "sales"]) {
      const { data } = await b.from(table).select("*").eq(table === "workspaces" ? "id" : "workspace_id", wsA);
      expect(data, table).toEqual([]);
    }
    const { data: all } = await b.from("watches").select("id");
    expect(all).toEqual([]);
  });

  it("B cannot change A's watch", async () => {
    const { data } = await b.from("watches").update({ asking_cents: 1 }).eq("id", watchA.id).select();
    expect(data).toEqual([]);
    const { data: still } = await a.from("watches").select("asking_cents").eq("id", watchA.id).single();
    expect(still!.asking_cents).toBe(72_500_000);
  });

  it("B cannot delete A's watch (no one can delete watches; they're archived)", async () => {
    const { error } = await b.from("watches").delete().eq("id", watchA.id);
    expect(error).not.toBeNull();
    const { error: ownErr } = await a.from("watches").delete().eq("id", watchA.id);
    expect(ownErr).not.toBeNull();
  });

  it("B cannot add a watch into A's shop or move one there", async () => {
    const { error } = await b.from("watches").insert({ workspace_id: wsA, brand: "Fake", model: "Watch" });
    expect(error?.code).toBe("42501");
    const mine = await addWatch(b, wsB);
    const { data } = await b.from("watches").update({ workspace_id: wsA }).eq("id", mine.id).select();
    expect(data ?? []).toEqual([]);
  });

  it("B cannot attach a photo row to A's watch or rename A's shop", async () => {
    const { error } = await b.from("watch_photos").insert({ workspace_id: wsB, watch_id: watchA.id, path: `${wsB}/${watchA.id}/x.jpg` });
    expect(error).not.toBeNull();
    const { data } = await b.from("workspaces").update({ name: "Hacked" }).eq("id", wsA).select();
    expect(data).toEqual([]);
  });

  it("B cannot sell or void in A's shop", async () => {
    const sale = await b.rpc("record_sale", { p_watch_id: watchA.id, p_buyer_name: "x", p_price_cents: 100 });
    expect(sale.error?.message).toMatch(/not found/i);
    const voided = await b.rpc("void_sale", { p_sale_id: saleA });
    expect(voided.error?.message).toMatch(/not found/i);
    const { data } = await a.from("sales").select("voided_at").eq("id", saleA).single();
    expect(data!.voided_at).toBeNull();
  });

  it("B cannot read, list, upload into or delete A's photos", async () => {
    const bucket = b.storage.from("watch-photos");
    expect((await bucket.download(photoPath)).data).toBeNull();
    expect((await bucket.createSignedUrl(photoPath, 60)).data).toBeNull();
    expect((await bucket.list(`${wsA}/${watchA.id}`)).data ?? []).toEqual([]);
    expect((await bucket.upload(`${wsA}/${watchA.id}/evil.jpg`, jpeg)).error).not.toBeNull();
    await bucket.remove([photoPath]);
    expect((await a.storage.from("watch-photos").download(photoPath)).data).not.toBeNull();
  });

  it("an owner can rename the shop but not change its plan", async () => {
    expect((await a.from("workspaces").update({ name: "Shop A2" }).eq("id", wsA)).error).toBeNull();
    expect((await a.from("workspaces").update({ plan: "business" }).eq("id", wsA)).error).not.toBeNull();
  });

  it("signed-out visitors see nothing", async () => {
    for (const table of ["workspaces", "watches", "sales", "watch_photos"]) {
      const { data } = await anon.from(table).select("*");
      expect(data ?? [], table).toEqual([]);
    }
    expect((await anon.storage.from("watch-photos").download(photoPath)).data).toBeNull();
    expect((await anon.rpc("create_workspace", { p_name: "x" })).error).not.toBeNull();
  });

  it("staff can work with stock but can't see serial numbers or void sales", async () => {
    const { data } = await staff.from("watches").select("id").eq("workspace_id", wsA);
    expect(data!.length).toBeGreaterThan(0);
    expect((await staff.from("watch_serials").select("*")).data).toEqual([]);
    expect((await a.from("watch_serials").select("serial").eq("watch_id", watchA.id).single()).data!.serial).toBe("SERIAL-A");
    expect((await staff.rpc("void_sale", { p_sale_id: saleA })).error).not.toBeNull();
  });
});

describe.skipIf(!url)("sales rules in the database", () => {
  let a: SupabaseClient, ws: string;
  beforeAll(async () => {
    a = (await dealer("sales")).client;
    ws = (await a.rpc("create_workspace", { p_name: "Sales shop" })).data;
  });

  it("stores the same profit as the app formula, for owned and consigned watches", async () => {
    const owned = await addWatch(a, ws);
    const consigned = await addWatch(a, ws, { ownership: "consigned", purchase_cost_cents: 0, other_costs_cents: 0, consignor_payout_cents: 40_000_000 });
    for (const [w, price, ship, fees] of [[owned, 73_000_050, 35_000, 1_999], [consigned, 46_000_000, 0, 500]] as const) {
      const { data: id, error } = await a.rpc("record_sale", {
        p_watch_id: w.id, p_buyer_name: "Ana", p_price_cents: price, p_shipping_cents: ship, p_fees_cents: fees,
      });
      expect(error).toBeNull();
      const { data: sale } = await a.from("sales").select("*").eq("id", id).single();
      expect(sale!.profit_cents).toBe(saleProfit(w, price, ship + fees));
    }
  });

  it("rejects a second sale of the same watch and direct writes", async () => {
    const w = await addWatch(a, ws);
    expect((await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "A", p_price_cents: 100 })).error).toBeNull();
    expect((await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "B", p_price_cents: 100 })).error).not.toBeNull();
    expect((await a.from("sales").insert({ workspace_id: ws, watch_id: w.id, buyer_name: "x", sold_on: "2026-12-10", payment_method: "Cash", price_cents: 1, ownership: "owned", cost_basis_cents: 0, consignor_payout_cents: 0 })).error).not.toBeNull();
    const other = await addWatch(a, ws);
    expect((await a.from("watches").update({ status: "sold" }).eq("id", other.id)).error).not.toBeNull();
    expect((await a.from("watches").update({ status: "available" }).eq("id", w.id)).error).not.toBeNull();
  });

  it("keeps cost at the time of sale; voiding returns the watch to available", async () => {
    const w = await addWatch(a, ws);
    const { data: id } = await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "A", p_price_cents: 80_000_000 });
    await a.from("watches").update({ purchase_cost_cents: 1 }).eq("id", w.id);
    const { data: sale } = await a.from("sales").select("cost_basis_cents").eq("id", id).single();
    expect(sale!.cost_basis_cents).toBe(61_650_000);
    expect((await a.rpc("void_sale", { p_sale_id: id })).error).toBeNull();
    const { data: after } = await a.from("watches").select("status").eq("id", w.id).single();
    expect(after!.status).toBe("available");
    expect((await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "B", p_price_cents: 1 })).error).toBeNull();
  });

  it("adds a trade-in to stock with cost equal to its credit", async () => {
    const w = await addWatch(a, ws);
    const noModel = await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "A", p_price_cents: 80_000_000, p_trade_in_cents: 20_000_000 });
    expect(noModel.error).not.toBeNull();
    const { data: id, error } = await a.rpc("record_sale", {
      p_watch_id: w.id, p_buyer_name: "A", p_price_cents: 80_000_000, p_trade_in_cents: 20_000_000, p_trade_in_brand: "Omega", p_trade_in_model: "Seamaster",
    });
    expect(error).toBeNull();
    const { data: sale } = await a.from("sales").select("trade_in_watch_id, profit_cents").eq("id", id).single();
    const { data: trade } = await a.from("watches").select("*").eq("id", sale!.trade_in_watch_id).single();
    expect(trade).toMatchObject({ brand: "Omega", status: "available", ownership: "owned", purchase_cost_cents: 20_000_000, workspace_id: ws });
    expect(sale!.profit_cents).toBe(80_000_000 - 61_650_000); // a trade-in is a payment, not a cost
  });

  it("dates a sale in Manila time by default", async () => {
    const w = await addWatch(a, ws);
    const { data: id } = await a.rpc("record_sale", { p_watch_id: w.id, p_buyer_name: "A", p_price_cents: 1 });
    const { data: sale } = await a.from("sales").select("sold_on").eq("id", id).single();
    const manila = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
    expect(sale!.sold_on).toBe(manila);
  });
});
