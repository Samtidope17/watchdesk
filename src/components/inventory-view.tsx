"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { LayoutGrid, List, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusBadge } from "@/components/status-badge";
import { WatchDial } from "@/components/watch-dial";
import { formatPeso } from "@/lib/money";
import { watchName, type Watch } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const filters = ["All", "Available", "Reserved", "Incoming", "Consigned", "Sold", "Archived"] as const;
type Filter = (typeof filters)[number];
const sorts = {
  newest: { label: "Newest first", fn: (a: Watch, b: Watch) => b.acquiredOn.localeCompare(a.acquiredOn) },
  oldest: { label: "Oldest stock first", fn: (a: Watch, b: Watch) => a.acquiredOn.localeCompare(b.acquiredOn) },
  priceHigh: { label: "Price: high to low", fn: (a: Watch, b: Watch) => b.asking - a.asking },
  priceLow: { label: "Price: low to high", fn: (a: Watch, b: Watch) => a.asking - b.asking },
};
type SortKey = keyof typeof sorts;

const TODAY = Date.UTC(2026, 11, 10); // sample "today" so ages stay stable in the prototype
const daysInStock = (w: Watch) => Math.round((TODAY - Date.parse(w.acquiredOn)) / 86_400_000);

function matches(w: Watch, f: Filter, q: string) {
  if (f === "Consigned" ? w.ownership !== "consigned" : f === "All" ? w.status === "archived" : w.status !== f.toLowerCase()) return false;
  const hay = `${w.brand} ${w.model} ${w.reference} ${w.dial}`.toLowerCase();
  return q.split(/\s+/).every((t) => hay.includes(t));
}

export function InventoryView({ initial }: { initial: Watch[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"grid" | "table">("table");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmArchive, setConfirmArchive] = useState(false);

  const shown = useMemo(
    () => items.filter((w) => matches(w, filter, query.trim().toLowerCase())).sort(sorts[sort].fn),
    [items, filter, query, sort],
  );
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const archiveSelected = () => {
    const before = items;
    setItems(items.map((w) => (selected.has(w.id) ? { ...w, status: "archived" } : w)));
    const n = selected.size;
    setSelected(new Set());
    toast.success(`${n} ${n === 1 ? "watch" : "watches"} archived`, {
      action: { label: "Undo", onClick: () => setItems(before) },
    });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-3 lg:block">
          <h1 className="font-display text-2xl tracking-tight sm:text-3xl lg:text-4xl">Inventory</h1>
          <p className="text-sm text-muted-foreground lg:mt-1">{items.filter((w) => w.status !== "archived").length} watches</p>
        </div>
        <Button variant="outline" className="hidden sm:inline-flex" onClick={() => toast("CSV import and export are part of Milestone 3")}>
          Import / export
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3 lg:mt-6 lg:flex-row lg:items-center">
        <div className="flex gap-2 lg:contents">
          <div className="relative flex-1 lg:w-72 lg:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Brand, model, reference"
              aria-label="Search inventory"
              className="h-11 pl-9 lg:h-9"
            />
          </div>
          <div className="flex shrink-0 rounded-md border bg-card p-0.5 lg:order-last" role="group" aria-label="View">
            {(["table", "grid"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={v === "grid" ? "Photo view" : "List view"}
                onClick={() => setView(v)}
                className={cn("flex size-10 items-center justify-center rounded-sm text-muted-foreground lg:size-8", view === v && "bg-accent text-foreground")}
              >
                {v === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-1 lg:px-0 lg:pb-0" role="group" aria-label="Filter by status">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "h-10 shrink-0 rounded-full border bg-card px-4 text-sm text-muted-foreground transition-colors hover:text-foreground lg:h-8 lg:px-3 lg:text-xs",
                filter === f && "border-foreground bg-primary text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {f}
            </button>
          ))}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort"
            className="order-first h-10 shrink-0 rounded-full border bg-card px-3 text-sm lg:order-last lg:ml-auto lg:h-8 lg:text-xs"
          >
            {Object.entries(sorts).map(([k, s]) => (
              <option key={k} value={k}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-2 rounded-xl border bg-primary px-4 py-2 text-sm text-primary-foreground shadow-lg lg:sticky lg:inset-x-auto lg:top-16 lg:bottom-auto lg:mt-4 lg:rounded-lg lg:shadow-none">
          <span className="font-medium">{selected.size} selected</span>
          <Button variant="secondary" className="ml-auto h-10 lg:h-8" onClick={() => toast("Bulk status change is part of Milestone 3")}>
            Change status
          </Button>
          <Button variant="secondary" className="h-10 lg:h-8" onClick={() => setConfirmArchive(true)}>Archive</Button>
          <button type="button" aria-label="Clear selection" className="flex size-10 items-center justify-center" onClick={() => setSelected(new Set())}>
            <X className="size-4" />
          </button>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <h2 className="font-medium">No watches match</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Nothing in {filter === "All" ? "your stock" : filter.toLowerCase()} matches “{query}”. Try a reference number or a different filter.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => { setQuery(""); setFilter("All"); }}>
            Clear search and filters
          </Button>
        </div>
      ) : view === "grid" ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((w) => (
            <li key={w.id} className="group relative overflow-hidden rounded-xl border bg-card">
              <input
                type="checkbox"
                aria-label={`Select ${watchName(w)}`}
                checked={selected.has(w.id)}
                onChange={() => toggle(w.id)}
                className="absolute top-3 left-3 z-10 size-5 opacity-70 group-hover:opacity-100 checked:opacity-100"
              />
              <Link href={`/inventory/${w.id}`} className="block">
                <WatchDial hex={w.dialHex} className="aspect-[4/3]" />
                <div className="space-y-1 p-3">
                  <StatusBadge status={w.status} ownership={w.ownership} />
                  <div className="truncate text-sm font-medium">{watchName(w)}</div>
                  <div className="truncate text-xs text-muted-foreground">{w.reference} · {w.year} · {w.boxPapers}</div>
                  <div className="pt-1 text-sm font-semibold">{formatPeso(w.asking)}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
        <ul className="mt-4 divide-y rounded-xl border bg-card md:hidden">
          {shown.map((w) => (
            <li key={w.id} className={cn("flex items-center", selected.has(w.id) && "bg-accent")}>
              <label className="flex size-12 shrink-0 items-center justify-center">
                <input type="checkbox" className="size-5" aria-label={`Select ${watchName(w)}`} checked={selected.has(w.id)} onChange={() => toggle(w.id)} />
              </label>
              <Link href={`/inventory/${w.id}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pr-4 active:bg-accent">
                <WatchDial hex={w.dialHex} className="size-11 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{watchName(w)}</div>
                  <div className="flex min-w-0 items-center gap-2">
                    <StatusBadge status={w.status} ownership={w.ownership} />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-semibold">{formatPeso(w.asking)}</div>
                  <div className={cn("text-xs text-muted-foreground", daysInStock(w) > 120 && "text-status-reserved")}>{daysInStock(w)}d in stock</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 hidden overflow-x-auto rounded-xl border bg-card md:block">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all shown"
                    checked={shown.every((w) => selected.has(w.id))}
                    onChange={(e) => setSelected(e.target.checked ? new Set(shown.map((w) => w.id)) : new Set())}
                  />
                </th>
                <th className="px-2 py-3 font-medium">Watch</th>
                <th className="px-2 py-3 font-medium">Status</th>
                <th className="px-2 py-3 text-right font-medium">Cost</th>
                <th className="px-2 py-3 text-right font-medium">Asking</th>
                <th className="px-2 py-3 text-right font-medium">Margin</th>
                <th className="px-4 py-3 text-right font-medium">Days</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {shown.map((w) => {
                const base = w.ownership === "owned" ? w.costBasis : w.payout;
                return (
                  <tr key={w.id} className="hover:bg-accent/60">
                    <td className="px-4 py-2.5">
                      <input type="checkbox" aria-label={`Select ${watchName(w)}`} checked={selected.has(w.id)} onChange={() => toggle(w.id)} />
                    </td>
                    <td className="px-2 py-2.5">
                      <Link href={`/inventory/${w.id}`} className="flex items-center gap-3">
                        <WatchDial hex={w.dialHex} className="size-9 shrink-0 rounded-md" />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{watchName(w)}</div>
                          <div className="truncate text-xs text-muted-foreground">{w.reference}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap"><StatusBadge status={w.status} ownership={w.ownership} /></td>
                    <td className="px-2 py-2.5 text-right whitespace-nowrap text-muted-foreground">
                      {w.ownership === "owned" ? formatPeso(w.costBasis) : `Payout ${formatPeso(w.payout)}`}
                    </td>
                    <td className="px-2 py-2.5 text-right whitespace-nowrap font-medium">{formatPeso(w.asking)}</td>
                    <td className="px-2 py-2.5 text-right whitespace-nowrap">{formatPeso(w.asking - base)}</td>
                    <td className={cn("px-4 py-2.5 text-right", daysInStock(w) > 120 && "text-status-reserved")}>{daysInStock(w)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      <AlertDialog open={confirmArchive} onOpenChange={setConfirmArchive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {selected.size} {selected.size === 1 ? "watch" : "watches"}?</AlertDialogTitle>
            <AlertDialogDescription>
              {items.filter((w) => selected.has(w.id)).map(watchName).join(", ")} will be hidden from your stock and
              totals. You can bring them back from the Archived filter.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={archiveSelected}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
