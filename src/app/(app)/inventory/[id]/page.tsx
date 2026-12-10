import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { RecordSaleSheet } from "@/components/record-sale-sheet";
import { StatusBadge } from "@/components/status-badge";
import { WatchDial } from "@/components/watch-dial";
import { formatPeso } from "@/lib/money";
import { deposits, getWatch, sales, saleProfit, watches } from "@/lib/sample-data";

export function generateStaticParams() {
  return watches.map((w) => ({ id: w.id }));
}

export default async function WatchPage({ params }: PageProps<"/inventory/[id]">) {
  const { id } = await params;
  const w = getWatch(id);
  if (!w) notFound();
  const sale = sales.find((s) => s.watchId === w.id);
  const deposit = deposits[w.id] ?? 0;
  const owned = w.ownership === "owned";

  const details: [string, string][] = [
    ["Reference", w.reference],
    ["Year", String(w.year)],
    ["Dial", w.dial],
    ["Condition", w.condition],
    ["Box and papers", w.boxPapers],
    [owned ? "Bought from" : "Consignor", w.contact],
    ["Acquired", new Date(w.acquiredOn).toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" })],
    ["Serial number", "Hidden · staff with permission only"],
  ];

  return (
    <div className="mx-auto max-w-5xl pb-20 lg:pb-0">
      <Link href="/inventory" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Inventory
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div>
          <WatchDial hex={w.dialHex} className="aspect-[3/2] rounded-xl border sm:aspect-square" />
          <div className="mt-3 hidden grid-cols-4 gap-2 sm:grid">
            {[0, 1, 2, 3].map((i) => (
              <WatchDial key={i} hex={w.dialHex} className={i === 0 ? "rounded-md ring-2 ring-gold" : "rounded-md opacity-70"} />
            ))}
          </div>
        </div>

        <div>
          <StatusBadge status={w.status} ownership={w.ownership} />
          <p className="mt-3 text-sm text-muted-foreground">{w.brand}</p>
          <h1 className="font-display text-2xl tracking-tight sm:text-3xl lg:text-4xl">{w.model}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{w.reference}</p>

          <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
            <div className="bg-card p-4">
              <div className="text-xs text-muted-foreground">Asking</div>
              <div className="mt-1 text-lg font-semibold">{formatPeso(w.asking)}</div>
            </div>
            <div className="bg-card p-4">
              <div className="text-xs text-muted-foreground">{owned ? "Your cost" : "Payout"}</div>
              <div className="mt-1 text-lg font-semibold">{formatPeso(owned ? w.costBasis : w.payout)}</div>
            </div>
            <div className="bg-card p-4">
              <div className="text-xs text-muted-foreground">Margin</div>
              <div className="mt-1 text-lg font-semibold">{formatPeso(saleProfit(w, w.asking, 0))}</div>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Lowest price you’ll accept: {formatPeso(w.minPrice)}</p>

          {deposit > 0 && (
            <div className="mt-4 rounded-lg border border-status-reserved/40 bg-status-reserved/5 p-3 text-sm">
              Reserved with a {formatPeso(deposit)} deposit. Balance {formatPeso(w.asking - deposit)}. The deposit is not counted as a sale until you complete it.
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            {sale ? (
              <div className="w-full rounded-lg border p-4 text-sm">
                Sold to <span className="font-medium">{sale.buyer}</span> for {formatPeso(sale.price)} on{" "}
                {new Date(sale.date).toLocaleDateString("en-PH", { day: "numeric", month: "short" })}. Profit{" "}
                <span className="font-medium text-gold">{formatPeso(saleProfit(w, sale.price, sale.saleCosts))}</span>.
              </div>
            ) : w.status === "archived" || w.status === "incoming" ? null : (
              <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0">
                <div className="lg:hidden">
                  <div className="text-xs text-muted-foreground">{deposit ? "Balance" : "Asking"}</div>
                  <div className="font-semibold">{formatPeso(w.asking - deposit)}</div>
                </div>
                <div className="flex-1 lg:flex-none">
                  <RecordSaleSheet watch={w} deposit={deposit} />
                </div>
              </div>
            )}
          </div>

          <dl className="mt-8 divide-y border-y text-sm">
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
