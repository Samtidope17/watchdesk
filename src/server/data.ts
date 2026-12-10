import type { Sale, Watch } from "@/lib/watch";
import { requireWorkspace } from "./session";

const BUCKET = "watch-photos";
const URL_TTL = 60 * 60; // signed photo links last 1 hour
export const thumbPath = (path: string) => path.replace(/\.jpg$/, "-thumb.jpg");

export type Photo = { id: string; path: string; url: string; thumb: string };
export type WatchRow = Watch & { thumb: string | null };

type Supa = Awaited<ReturnType<typeof requireWorkspace>>["supabase"];

async function signedUrls(supabase: Supa, paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(paths, URL_TTL);
  return new Map((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl] as const] : [])));
}

/** All watches in the shop, newest first, each with a small cover photo. */
export async function listWatches(): Promise<WatchRow[]> {
  const { supabase, workspace } = await requireWorkspace();
  const [{ data: watches, error }, { data: photos }] = await Promise.all([
    supabase.from("watches").select("*").eq("workspace_id", workspace.id).order("created_at", { ascending: false }),
    supabase.from("watch_photos").select("watch_id, path").eq("workspace_id", workspace.id).order("position").order("created_at"),
  ]);
  if (error) throw error;
  const cover = new Map<string, string>();
  for (const p of photos ?? []) if (!cover.has(p.watch_id)) cover.set(p.watch_id, thumbPath(p.path));
  const urls = await signedUrls(supabase, [...cover.values()]);
  return (watches as Watch[]).map((w) => ({ ...w, thumb: urls.get(cover.get(w.id) ?? "") ?? null }));
}

/** One watch with its photos, its live sale, and the serial number (owners and admins only). */
export async function getWatch(id: string) {
  const { supabase, isAdmin, canEdit, workspace } = await requireWorkspace();
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [{ data: watch }, { data: photos }, { data: sale }, { data: serial }] = await Promise.all([
    supabase.from("watches").select("*").eq("id", id).maybeSingle(),
    supabase.from("watch_photos").select("id, path").eq("watch_id", id).order("position").order("created_at"),
    supabase.from("sales").select("*").eq("watch_id", id).is("voided_at", null).maybeSingle(),
    isAdmin ? supabase.from("watch_serials").select("serial").eq("watch_id", id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (!watch) return null;
  const urls = await signedUrls(supabase, (photos ?? []).flatMap((p) => [p.path, thumbPath(p.path)]));
  return {
    watch: watch as Watch,
    photos: (photos ?? []).map((p) => ({ ...p, url: urls.get(p.path) ?? "", thumb: urls.get(thumbPath(p.path)) ?? "" })) as Photo[],
    sale: sale as Sale | null,
    serial: (serial as { serial: string } | null)?.serial ?? null,
    isAdmin,
    canEdit,
    workspace,
  };
}

export type SaleRow = Sale & { watch: Pick<Watch, "id" | "brand" | "model" | "reference"> };

export async function listSales(): Promise<SaleRow[]> {
  const { supabase, workspace } = await requireWorkspace();
  const { data, error } = await supabase
    .from("sales")
    .select("*, watch:watches!sales_watch_id_workspace_id_fkey(id, brand, model, reference)")
    .eq("workspace_id", workspace.id)
    .order("sold_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as SaleRow[];
}
