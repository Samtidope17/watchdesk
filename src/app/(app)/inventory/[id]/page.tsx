import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Pencil } from "lucide-react";
import { RecordSaleSheet } from "@/components/record-sale-sheet";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { ArchiveButton, VoidSaleButton } from "@/components/watch-actions";
import { WatchPhotos } from "@/components/watch-photos";
import { formatPeso } from "@/lib/money";
import { costBasis, saleProfit, watchName } from "@/lib/watch";
import { getWatch } from "@/server/data";

const date = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" });

export default async function WatchPage({ params }: PageProps<"/inventory/[id]">) {
  const { id } = await params;
  const data = await getWatch(id);
  if (!data) notFound();
  const { watch: w, photos, sale, serial, isAdmin, canEdit, workspace } = data;
  const owned = w.ownership === "owned";
  const sellable = canEdit && (w.status === "available" || w.status === "reserved");

  const details: [string, string][] = [
    ["Reference", w.reference],
    ["Year", w.year ? String(w.year) : ""],
    ["Dial", w.dial],
    ["Condition", w.condition ?? ""],
    ["Box and papers", w.box_papers],
    [owned ? "Bought from" : "Owner", w.supplier],
    ["Acquired", date(w.acquired_on)],
    ...(owned && w.other_costs_cents ? [["Paid / extra costs", `${formatPeso(w.purchase_cost_cents)} + ${formatPeso(w.other_costs_cents)}`] as [string, string]] : []),
    ["Serial number", isAdmin ? serial ?? "" : "Hidden · owner and admins only"],
    ["Notes", w.notes],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto max-w-5xl pb-24 lg:pb-0">
      <div className="flex items-center justify-between">
        <Link href="/inventory" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" /> Inventory
        </Link>
        {canEdit && (
          <Button asChild variant="outline" className="h-11">
            <Link href={`/inventory/${w.id}/edit`}><Pencil /> Edit</Link>
          </Button>
        )}
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <WatchPhotos photos={photos} name={watchName(w)} workspaceId={workspace.id} watchId={w.id} canEdit={canEdit} />

        <div>
          <StatusBadge status={w.status} ownership={w.ownership} />
          <p className="mt-3 text-sm text-muted-foreground">{w.brand}</p>
          <h1 className="font-display text-3xl tracking-tight lg:text-4xl">{w.model}</h1>
          {w.reference && <p className="mt-1 text-sm text-muted-foreground">{w.reference}</p>}

          <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
            <div className="bg-card p-3 sm:p-4">
              <div className="text-xs text-muted-foreground">Asking</div>
              <div className="mt-1 font-semibold sm:text-lg">{w.asking_cents === null ? "–" : formatPeso(w.asking_cents)}</div>
            </div>
            <div className="bg-card p-3 sm:p-4">
              <div className="text-xs text-muted-foreground">{owned ? "Your cost" : "Payout"}</div>
              <div className="mt-1 font-semibold sm:text-lg">{formatPeso(owned ? costBasis(w) : w.consignor_payout_cents)}</div>
            </div>
            <div className="bg-card p-3 sm:p-4">
              <div className="text-xs text-muted-foreground">Margin</div>
              <div className="mt-1 font-semibold sm:text-lg">{w.asking_cents === null ? "–" : formatPeso(saleProfit(w, w.asking_cents, 0))}</div>
            </div>
          </div>
          {w.min_price_cents !== null && <p className="mt-2 text-sm text-muted-foreground">Lowest price you’ll accept: {formatPeso(w.min_price_cents)}</p>}

          {sale && (
            <div className="mt-6 space-y-3 rounded-lg border p-4 text-sm">
              <p>
                Sold to <span className="font-medium">{sale.buyer_name}</span> for {formatPeso(sale.price_cents)} on {date(sale.sold_on)} ·{" "}
                {sale.payment_method}. Profit <span className="font-semibold text-gold">{formatPeso(sale.profit_cents)}</span>.
              </p>
              {sale.trade_in_cents > 0 && sale.trade_in_watch_id && (
                <p>
                  Includes a <Link href={`/inventory/${sale.trade_in_watch_id}`} className="underline underline-offset-4">trade-in</Link> worth {formatPeso(sale.trade_in_cents)}.
                </p>
              )}
              {isAdmin && <VoidSaleButton saleId={sale.id} name={watchName(w)} />}
            </div>
          )}

          {sellable && (
            <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
              <div className="lg:hidden">
                <div className="text-xs text-muted-foreground">Asking</div>
                <div className="font-semibold">{w.asking_cents === null ? "–" : formatPeso(w.asking_cents)}</div>
              </div>
              <div className="flex-1 lg:flex-none">
                <RecordSaleSheet watch={w} />
              </div>
            </div>
          )}

          <dl className="mt-8 divide-y border-y text-sm">
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="shrink-0 text-muted-foreground">{k}</dt>
                <dd className="text-right whitespace-pre-line">{v}</dd>
              </div>
            ))}
          </dl>

          {canEdit && w.status !== "sold" && (
            <div className="mt-6">
              <ArchiveButton id={w.id} name={watchName(w)} status={w.status} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
