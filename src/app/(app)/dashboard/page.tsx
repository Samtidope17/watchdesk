import Link from "next/link";
import { ArrowUpRight, Camera, ChevronRight, Hourglass, Plus, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrendChart } from "@/components/trend-chart";
import { StatusBadge } from "@/components/status-badge";
import { formatPeso } from "@/lib/money";
import { dashboardFigures, monthlyTrend, todayIn, watchName, type Status } from "@/lib/watch";
import { listSales, listWatches } from "@/server/data";
import { requireWorkspace } from "@/server/session";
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
    <div className="rounded-xl border bg-card p-3 lg:p-5">
      <div className="text-sm text-muted-foreground lg:text-xs">{label}</div>
      <div className={cn("mt-1 text-xl font-semibold tracking-tight lg:mt-2 lg:text-2xl", emphasis && "text-gold")}>{value}</div>
      {note && <div className="mt-1 hidden text-xs text-muted-foreground sm:block">{note}</div>}
    </div>
  );
}

const day = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-PH", { day: "numeric", month: "short" });

export default async function DashboardPage() {
  const [{ workspace, canEdit }, watches, allSales] = await Promise.all([requireWorkspace(), listWatches(), listSales()]);
  const today = todayIn(workspace.time_zone);
  const month = today.slice(0, 7);
  const f = dashboardFigures(watches, allSales, month);
  const trend = monthlyTrend(allSales, month);
  const sales = allSales.filter((s) => !s.voided_at).slice(0, 5);
  const monthName = new Date(month + "-01T00:00:00").toLocaleString("en-PH", { month: "long" });

  if (watches.length === 0) {
    return (
      <div className="mx-auto max-w-xl pt-6 text-center">
        <h1 className="font-display text-3xl tracking-tight">Welcome to {workspace.name}</h1>
        <p className="mt-3 text-muted-foreground">Start by adding the watches you have now. Your totals and profit show up here as you go.</p>
        {canEdit && (
          <Button asChild className="mt-6 h-12 px-6 text-base">
            <Link href="/inventory/new"><Plus /> Add your first watch</Link>
          </Button>
        )}
      </div>
    );
  }

  const inStock = watches.filter((w) => w.status === "available" || w.status === "reserved");
  const aged = (w: (typeof watches)[number]) => (Date.parse(today) - Date.parse(w.acquired_on)) / 86_400_000;
  const alerts = [
    ...inStock.filter((w) => w.asking_cents === null).map((w) => ({ w, icon: Tag, tone: "text-status-reserved", note: "No asking price yet" })),
    ...inStock.filter((w) => !w.thumb).map((w) => ({ w, icon: Camera, tone: "text-muted-foreground", note: "No photos yet" })),
    ...inStock.filter((w) => aged(w) > 120).map((w) => ({ w, icon: Hourglass, tone: "text-status-reserved", note: `${Math.round(aged(w))} days in stock` })),
  ].slice(0, 4);
  const attention = (
    <>
      <h2 className="text-sm font-medium">Needs attention</h2>
      {alerts.length === 0 && <p className="mt-2 text-sm text-muted-foreground">All good. Every watch in stock has a price and photos.</p>}
      <ul className="mt-2 -mx-2 text-sm">
        {alerts.map(({ w, icon: Icon, tone, note }) => (
          <li key={w.id + note}>
            <Link href={`/inventory/${w.id}`} className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 hover:bg-accent active:bg-accent">
              <Icon className={cn("size-5 shrink-0", tone)} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{watchName(w)}</span>
                <span className="block text-muted-foreground">{note}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
  const counts = statusOrder.map((s) => ({ s, n: watches.filter((w) => w.status === s).length }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="hidden text-sm text-muted-foreground sm:block">Dashboard</p>
          <h1 className="font-display text-2xl tracking-tight sm:text-3xl lg:text-4xl">{monthName} at a glance</h1>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">1–{day(today)} · Manila time</span>
      </div>

      <section aria-label="Needs attention" className="rounded-xl border bg-card p-4 lg:hidden">{attention}</section>

      <section aria-label="This month" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Profit" value={formatPeso(f.netProfit)} note="After each sale’s shipping and fees" emphasis />
        <Stat label="Total sales" value={formatPeso(f.totalSales)} note={`${f.soldUnits} ${f.soldUnits === 1 ? "watch" : "watches"} sold`} />
        <Stat label="Gross profit" value={formatPeso(f.grossProfit)} note="Before expenses" />
        <Stat label="Inventory value" value={formatPeso(f.inventoryValue)} note={`Cost ${formatPeso(f.inventoryCost)}`} />
      </section>

      <section aria-label="Stock" className="grid grid-cols-4 divide-x rounded-xl border bg-card py-3 text-center lg:hidden">
        {[["In stock", f.inventoryUnits], ["Reserved", f.reserved], ["Incoming", f.incomingUnits], ["Consigned", f.consignedUnits]].map(([l, n]) => (
          <div key={l}>
            <div className="text-xl font-semibold">{n}</div>
            <div className="text-xs text-muted-foreground">{l}</div>
          </div>
        ))}
      </section>

      <section aria-label="Stock" className="hidden grid-cols-4 gap-3 lg:grid">
        <Stat label="In stock (owned)" value={String(f.inventoryUnits)} note="Available and reserved" />
        <Stat label="Reserved" value={String(f.reserved)} note="Not counted as sold" />
        <Stat label="Incoming" value={String(f.incomingUnits)} note={`${formatPeso(f.incomingCost)} committed`} />
        <Stat label="On consignment" value={String(f.consignedUnits)} note={`${formatPeso(f.consignedValue)} asking, not yours`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="min-w-0 rounded-xl border bg-card p-4 lg:col-span-2 lg:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Sales and net profit</h2>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-chart-1" />Sales</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-chart-2" />Profit</span>
            </div>
          </div>
          <div className="mt-4">
            <TrendChart data={trend} />
          </div>
        </section>

        <section className="rounded-xl border bg-card p-4 lg:p-5">
          <div className="hidden lg:block">{attention}</div>

          <h2 className="text-sm font-medium lg:mt-6">Stock by status</h2>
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
        {sales.length === 0 && <p className="border-t p-4 text-sm text-muted-foreground lg:px-5">No sales yet. Open a watch and tap Record sale.</p>}
        <ul className="divide-y border-t">
          {sales.map((s) => (
            <li key={s.id}>
              <Link href={`/inventory/${s.watch.id}`} className="flex min-h-14 items-center gap-4 px-4 py-3 hover:bg-accent active:bg-accent lg:px-5">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{watchName(s.watch)}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {s.buyer_name} · {day(s.sold_on)} · {s.payment_method}
                    {s.ownership === "consigned" && " · consigned"}
                  </div>
                </div>
                <div className="text-right text-sm font-medium">{formatPeso(s.price_cents)}</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
