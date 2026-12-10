"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { parsePesos, type Centavos } from "@/lib/money";
import { boxPapersOptions, conditions, paymentMethods, type Status } from "@/lib/watch";
import { requireWorkspace } from "@/server/session";
import { createClient } from "@/server/supabase";
import { thumbPath } from "@/server/data";

export type ActionResult = { error?: string; fieldErrors?: Record<string, string>; id?: string } | undefined;

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const MONEY_ERROR = "Enter an amount like 325,000 or 325000.50";
const MAX_CENTAVOS = 100_000_000_000_00; // ₱100 billion: far above any watch, well inside a safe integer

function money(f: FormData, k: string, errors: Record<string, string>, { required = false } = {}): Centavos | null {
  const raw = String(f.get(k) ?? "").trim();
  if (!raw) {
    if (required) errors[k] = "Enter an amount.";
    return null;
  }
  try {
    const c = parsePesos(raw);
    if (c < 0 || c > MAX_CENTAVOS) throw new RangeError();
    return c;
  } catch {
    errors[k] = MONEY_ERROR;
    return null;
  }
}

async function editor() {
  const ctx = await requireWorkspace();
  if (!ctx.canEdit) throw new Error("Your role can view this shop but not change it.");
  return ctx;
}

/** Create a shop for a newly signed-up dealer. */
export async function createShop(_: ActionResult, f: FormData): Promise<ActionResult> {
  const name = text(f, "name", 80);
  if (!name) return { fieldErrors: { name: "Enter your shop name. You can change it later." } };
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_workspace", { p_name: name });
  if (error) return { error: "We couldn't create your shop. Please try again." };
  redirect("/dashboard");
}

export async function renameShop(_: ActionResult, f: FormData): Promise<ActionResult> {
  const { supabase, workspace, isAdmin } = await requireWorkspace();
  if (!isAdmin) return { error: "Only the shop owner can rename the shop." };
  const name = text(f, "name", 80);
  if (!name) return { fieldErrors: { name: "Enter your shop name." } };
  const { error } = await supabase.from("workspaces").update({ name }).eq("id", workspace.id);
  if (error) return { error: "We couldn't save the name. Please try again." };
  refresh();
  return { id: workspace.id };
}

/** Add a watch (no id) or save changes to one. Returns the watch id so the page can upload photos to it. */
export async function saveWatch(_: ActionResult, f: FormData): Promise<ActionResult> {
  const { supabase, workspace, isAdmin } = await editor();
  const id = text(f, "id", 36) || null;
  const errors: Record<string, string> = {};
  const brand = text(f, "brand", 80);
  const model = text(f, "model", 120);
  if (!brand) errors.brand = "Enter the brand, like Rolex or Seiko.";
  if (!model) errors.model = "Enter the model, like Submariner Date.";
  const ownership = f.get("ownership") === "consigned" ? "consigned" : "owned";
  const yearRaw = text(f, "year", 4);
  const year = yearRaw ? Number(yearRaw) : null;
  if (year !== null && !(Number.isInteger(year) && year >= 1800 && year <= 2100)) errors.year = "Enter a year like 2021, or leave it empty.";
  const condition = conditions.find((c) => c === f.get("condition")) ?? null;
  const boxPapers = boxPapersOptions.find((c) => c === f.get("box_papers")) ?? "Watch only";
  const status = (["available", "reserved", "incoming"] as const).find((s) => s === f.get("status"));
  const purchase = money(f, "purchase_cost", errors, { required: ownership === "owned" });
  const other = money(f, "other_costs", errors);
  const payout = money(f, "consignor_payout", errors, { required: ownership === "consigned" });
  const asking = money(f, "asking", errors);
  const minPrice = money(f, "min_price", errors);
  const acquiredOn = text(f, "acquired_on", 10);
  if (acquiredOn && !/^\d{4}-\d{2}-\d{2}$/.test(acquiredOn)) errors.acquired_on = "Pick a date.";
  if (Object.keys(errors).length) return { fieldErrors: errors, error: "Please fix the highlighted fields." };

  const row = {
    brand, model, year, condition, ownership,
    reference: text(f, "reference", 80),
    dial: text(f, "dial", 60),
    box_papers: boxPapers,
    purchase_cost_cents: ownership === "owned" ? purchase ?? 0 : 0,
    other_costs_cents: other ?? 0,
    consignor_payout_cents: ownership === "consigned" ? payout ?? 0 : 0,
    asking_cents: asking,
    min_price_cents: minPrice,
    supplier: text(f, "supplier", 120),
    notes: text(f, "notes", 2000),
    ...(acquiredOn ? { acquired_on: acquiredOn } : {}),
    ...(status ? { status } : {}),
  };
  const { data, error } = id
    ? await supabase.from("watches").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("watches").insert({ ...row, workspace_id: workspace.id }).select("id").single();
  if (error || !data) {
    return { error: error?.message.includes("sale") ? error.message : "We couldn't save this watch. Please try again." };
  }
  if (isAdmin && f.has("serial")) {
    const serial = text(f, "serial", 80);
    const { error: serialError } = serial
      ? await supabase.from("watch_serials").upsert({ watch_id: data.id, workspace_id: workspace.id, serial })
      : await supabase.from("watch_serials").delete().eq("watch_id", data.id);
    if (serialError) return { error: "The watch was saved, but not its serial number. Please try again.", id: data.id };
  }
  refresh();
  return { id: data.id };
}

/** Change status of one or more watches: available, reserved, incoming or archived (never sold). */
export async function setStatus(ids: string[], status: Exclude<Status, "sold">): Promise<ActionResult> {
  const { supabase, workspace } = await editor();
  if (!["available", "reserved", "incoming", "archived"].includes(status) || !ids.length) return { error: "Nothing to change." };
  const { error } = await supabase.from("watches").update({ status })
    .in("id", ids.slice(0, 500)).eq("workspace_id", workspace.id).neq("status", "sold");
  if (error) return { error: "We couldn't change the status. Please try again." };
  refresh();
  return {};
}

export async function recordSale(watchId: string, _: ActionResult, f: FormData): Promise<ActionResult> {
  const { supabase } = await editor();
  const errors: Record<string, string> = {};
  const buyer = text(f, "buyer", 120);
  if (!buyer) errors.buyer = "Add the buyer’s name so the sale shows in their history.";
  const price = money(f, "price", errors, { required: true });
  if (price === 0) errors.price = "Sale price must be more than ₱0.";
  const shipping = money(f, "shipping", errors) ?? 0;
  const fees = money(f, "fees", errors) ?? 0;
  const tradeIn = money(f, "trade_in", errors) ?? 0;
  if (price && tradeIn > price) errors.trade_in = "Trade-in credit can’t be more than the sale price.";
  const tradeBrand = text(f, "trade_in_brand", 80);
  const tradeModel = text(f, "trade_in_model", 120);
  if (tradeIn > 0 && (!tradeBrand || !tradeModel)) errors.trade_in_brand = "Add the trade-in watch’s brand and model. It goes into your stock.";
  const method = paymentMethods.find((m) => m === f.get("method")) ?? "Cash";
  const soldOn = text(f, "sold_on", 10);
  if (soldOn && !/^\d{4}-\d{2}-\d{2}$/.test(soldOn)) errors.sold_on = "Pick a date.";
  if (Object.keys(errors).length || price === null) return { fieldErrors: errors };

  const { data, error } = await supabase.rpc("record_sale", {
    p_watch_id: watchId,
    p_buyer_name: buyer,
    p_price_cents: price,
    p_shipping_cents: shipping,
    p_fees_cents: fees,
    p_trade_in_cents: tradeIn,
    p_payment_method: method,
    p_sold_on: soldOn || null,
    p_trade_in_brand: tradeBrand || null,
    p_trade_in_model: tradeModel || null,
  });
  if (error) {
    if (error.code === "23505") return { error: "This watch already has a sale. Refresh the page to see it." };
    return { error: error.code === "23514" ? error.message : "We couldn't record the sale. Please try again." };
  }
  refresh();
  return { id: data as string };
}

export async function voidSale(saleId: string): Promise<ActionResult> {
  const { supabase, isAdmin } = await editor();
  if (!isAdmin) return { error: "Only the shop owner can void a sale." };
  const { error } = await supabase.rpc("void_sale", { p_sale_id: saleId });
  if (error) return { error: "We couldn't void this sale. Please try again." };
  refresh();
  return {};
}

export async function deletePhoto(photoId: string): Promise<ActionResult> {
  const { supabase } = await editor();
  const { data } = await supabase.from("watch_photos").delete().eq("id", photoId).select("path").maybeSingle();
  if (!data) return { error: "We couldn't remove that photo." };
  await supabase.storage.from("watch-photos").remove([data.path, thumbPath(data.path)]);
  refresh();
  return {};
}

export async function makeCover(watchId: string, photoId: string): Promise<ActionResult> {
  const { supabase } = await editor();
  const { data: photos } = await supabase.from("watch_photos").select("id").eq("watch_id", watchId).order("position").order("created_at");
  const order = [photoId, ...(photos ?? []).map((p) => p.id).filter((p) => p !== photoId)];
  await Promise.all(order.map((id, position) => supabase.from("watch_photos").update({ position }).eq("id", id)));
  refresh();
  return {};
}
