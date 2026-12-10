import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPeso, sum } from "@/lib/money";
import { todayIn, watchName } from "@/lib/watch";
import { listSales } from "@/server/data";
import { requireWorkspace } from "@/server/session";
import { cn } from "@/lib/utils";

const day = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" });

export default async function SalesPage() {
  const [{ workspace }, sales] = await Promise.all([requireWorkspace(), listSales()]);
  const month = todayIn(workspace.time_zone).slice(0, 7);
  const thisMonth = sales.filter((s) => !s.voided_at && s.sold_on.startsWith(month));
  const monthName = new Date(month + "-01T00:00:00").toLocaleString("en-PH", { month: "long" });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl tracking-tight lg:text-4xl">Sales</h1>
      <p className="mt-1 text-muted-foreground">
        {monthName}: {formatPeso(sum(thisMonth.map((s) => s.price_cents)))} sold · {formatPeso(sum(thisMonth.map((s) => s.profit_cents)))} profit after sale costs
      </p>
      {sales.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <h2 className="text-lg font-medium">No sales yet</h2>
          <p className="mt-2 max-w-sm text-muted-foreground">Open a watch in your inventory and tap Record sale. Its profit is worked out for you.</p>
          <Button asChild className="mt-6 h-12 px-6 text-base"><Link href="/inventory">Go to inventory</Link></Button>
        </div>
      ) : (
        <ul className="mt-6 divide-y rounded-xl border bg-card">
          {sales.map((s) => (
            <li key={s.id}>
              <Link href={`/inventory/${s.watch.id}`} className={cn("flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-accent active:bg-accent lg:px-5", s.voided_at && "opacity-60")}>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{watchName(s.watch)}</div>
                  <div className="truncate text-sm text-muted-foreground">
                    {day(s.sold_on)} · {s.buyer_name} · {s.payment_method}
                    {s.ownership === "consigned" && " · consigned"}
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn("font-semibold", s.voided_at && "line-through")}>{formatPeso(s.price_cents)}</div>
                  <div className="text-sm text-muted-foreground">
                    {s.voided_at ? "Voided" : `${s.profit_cents < 0 ? "" : "+"}${formatPeso(s.profit_cents)} profit`}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
