import Link from "next/link";
import { ArrowUpRight, CalendarClock, Truck } from "lucide-react";
import { TrendChart } from "@/components/trend-chart";
import { StatusBadge } from "@/components/status-badge";
import { formatPeso } from "@/lib/money";
import {
  dashboardFigures, getWatch, operatingExpensesThisMonth, sales, trend, watchName, watches, type Status,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const statusOrder: Status[] = ["available", "reserved", "incoming", "sold", "archived"];
const statusFill: Record<Status, string> = {
  available: "bg-status-available",
  reserved: "bg-status-reserved",
  incoming: "bg-status-incoming",
  sold: "bg-status-sold",
  archived: "bg-status-archived",
};

function Stat({ label, value, note, emphasis }: { label: string; value: string; note?: string; emphasis?: boolean }) {
  return (
    <div className="rounded-xl border bg-card p-4 lg:p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("mt-2 text-xl font-semibold tracking-tight lg:text-2xl", emphasis && "text-gold")}>{value}</div>
      {note && <div className="mt-1 text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const f = dashboardFigures(watches, sales, operatingExpensesThisMonth);
  const counts = statusOrder.map((s) => ({ s, n: watches.filter((w) => w.status === s).length }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Dashboard</p>
          <h1 className="font-display text-3xl tracking-tight lg:text-4xl">December at a glance</h1>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">1–10 Dec 2026 · Manila time</span>
      </div>

      <section aria-label="This month" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Net profit" value={formatPeso(f.netProfit)} note="After all expenses" emphasis />
        <Stat label="Total sales" value={formatPeso(f.totalSales)} note={`${sales.length} watches sold`} />
        <Stat label="Gross profit" value={formatPeso(f.grossProfit)} note="Before expenses" />
        <Stat label="Inventory value" value={formatPeso(f.inventoryValue)} note={`Cost ${formatPeso(f.inventoryCost)}`} />
      </section>

      <section aria-label="Stock" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="In stock (owned)" value={String(f.inventoryUnits)} note="Available and reserved" />
        <Stat label="Reserved" value={String(f.reserved)} note="Deposits are not sales yet" />
        <Stat label="Incoming" value={String(f.incomingUnits)} note={`${formatPeso(f.incomingCost)} committed`} />
        <Stat label="On consignment" value={String(f.consignedUnits)} note={`${formatPeso(f.consignedValue)} asking, not yours`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="min-w-0 rounded-xl border bg-card p-4 lg:col-span-2 lg:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Sales and net profit</h2>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-chart-1" />Sales</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-chart-2" />Net profit</span>
            </div>
          </div>
          <div className="mt-4">
            <TrendChart data={trend} />
          </div>
        </section>

        <section className="rounded-xl border bg-card p-4 lg:p-5">
          <h2 className="text-sm font-medium">Needs attention</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-status-reserved" />
              <div>
                <Link href="/inventory/w2" className="font-medium hover:underline">Omega Speedmaster reservation</Link>
                <p className="text-muted-foreground">Expires in 2 days · {formatPeso(22500000)} balance due</p>
              </div>
            </li>
            <li className="flex gap-3">
              <Truck className="mt-0.5 size-4 shrink-0 text-status-incoming" />
              <div>
                <Link href="/inventory/w6" className="font-medium hover:underline">Rolex Datejust 41 arriving</Link>
                <p className="text-muted-foreground">Expected 12 Dec · paid in full</p>
              </div>
            </li>
            <li className="flex gap-3">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-status-reserved" />
              <div>
                <Link href="/inventory/w7" className="font-medium hover:underline">Aquanaut layaway payment</Link>
                <p className="text-muted-foreground">Due 15 Dec · {formatPeso(50000000)}</p>
              </div>
            </li>
          </ul>

          <h2 className="mt-6 text-sm font-medium">Stock by status</h2>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={counts.map((c) => `${c.n} ${c.s}`).join(", ")}>
            {counts.map(({ s, n }) => (
              <div key={s} className={statusFill[s]} style={{ width: `${(n / watches.length) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
            {counts.map(({ s, n }) => (
              <li key={s} className="flex items-center justify-between">
                <StatusBadge status={s} />
                <span className="text-muted-foreground">{n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border bg-card">
        <div className="flex items-center justify-between p-4 lg:px-5">
          <h2 className="text-sm font-medium">Recent sales</h2>
          <Link href="/sales" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            All sales <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <ul className="divide-y border-t">
          {sales.map((s) => {
            const w = getWatch(s.watchId)!;
            return (
              <li key={s.id}>
                <Link href={`/inventory/${w.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-accent lg:px-5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{watchName(w)}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {s.buyer} · {new Date(s.date).toLocaleDateString("en-PH", { day: "numeric", month: "short" })} · {s.method}
                      {w.ownership === "consigned" && " · consigned"}
                    </div>
                  </div>
                  <div className="text-right text-sm font-medium">{formatPeso(s.price)}</div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
