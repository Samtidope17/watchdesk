import Link from "next/link";
import { formatPeso, sum } from "@/lib/money";
import { getWatch, saleProfit, sales, watchName } from "@/lib/sample-data";

export default function SalesPage() {
  const rows = sales.map((s) => {
    const w = getWatch(s.watchId)!;
    return { s, w, profit: saleProfit(w, s.price, s.saleCosts) };
  });
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl tracking-tight lg:text-4xl">Sales</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        December · {formatPeso(sum(sales.map((s) => s.price)))} sold · {formatPeso(sum(rows.map((r) => r.profit)))} profit after sale costs
      </p>
      <ul className="mt-6 divide-y rounded-xl border bg-card">
        {rows.map(({ s, w, profit }) => (
          <li key={s.id}>
            <Link href={`/inventory/${w.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-accent lg:px-5">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{watchName(w)}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {new Date(s.date).toLocaleDateString("en-PH", { day: "numeric", month: "short" })} · {s.buyer} · {s.method}
                  {w.ownership === "consigned" && " · consigned"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{formatPeso(s.price)}</div>
                <div className="text-xs text-muted-foreground">+{formatPeso(profit)} profit</div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
