"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { formatPeso, parsePesos, sum, type Centavos } from "@/lib/money";
import { saleProfit, watchName, type Watch } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const toInput = (c: Centavos) => String(c / 100);

function readPesos(v: string): Centavos | null {
  if (!v.trim()) return 0;
  try {
    return parsePesos(v);
  } catch {
    return null;
  }
}

function MoneyField({ id, label, value, onChange, error, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">₱</span>
        <Input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className="h-11 pl-7 lg:h-9"
        />
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn("text-xs", error ? "text-destructive" : "text-status-reserved")}>{error ?? hint}</p>
      )}
    </div>
  );
}

export function RecordSaleSheet({ watch, deposit = 0 }: { watch: Watch; deposit?: Centavos }) {
  const [open, setOpen] = useState(false);
  const [buyer, setBuyer] = useState("");
  const [price, setPrice] = useState(toInput(watch.asking));
  const [shipping, setShipping] = useState("");
  const [fees, setFees] = useState("");
  const [tradeIn, setTradeIn] = useState("");
  const [method, setMethod] = useState("Bank transfer");
  const [submitted, setSubmitted] = useState(false);

  const priceC = readPesos(price);
  const shippingC = readPesos(shipping);
  const feesC = readPesos(fees);
  const tradeC = readPesos(tradeIn);
  const bad = "Enter an amount like 325,000 or 325000.50";
  const errors = {
    buyer: submitted && !buyer.trim() ? "Add the buyer’s name so the sale shows in their history." : undefined,
    price: priceC === null ? bad : priceC <= 0 ? "Sale price must be more than ₱0." : undefined,
    shipping: shippingC === null ? bad : undefined,
    fees: feesC === null ? bad : undefined,
    tradeIn: tradeC === null ? bad : priceC !== null && tradeC !== null && tradeC > priceC ? "Trade-in credit can’t be more than the sale price." : undefined,
  };
  const valid = !Object.values(errors).some(Boolean) && priceC !== null && shippingC !== null && feesC !== null && tradeC !== null;
  const saleCosts = valid ? sum([shippingC, feesC]) : 0;
  const profit = valid ? saleProfit(watch, priceC, saleCosts) : null;
  const toCollect = valid ? priceC - tradeC - deposit : null;
  const belowMin = priceC !== null && priceC > 0 && priceC < watch.minPrice;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!buyer.trim() || !valid) return;
    setOpen(false);
    toast.success(`Sale of ${watchName(watch)} recorded`, {
      description: `${formatPeso(priceC)} from ${buyer.trim()}. Prototype only: nothing was saved.`,
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="lg" className="h-12 w-full text-base sm:w-auto lg:h-10 lg:text-sm">Record sale</Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <form onSubmit={submit} noValidate className="flex min-h-full flex-col">
          <SheetHeader className="border-b">
            <SheetTitle>Record sale</SheetTitle>
            <SheetDescription>{watchName(watch)} · {watch.reference}</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="buyer">Buyer</Label>
              <Input id="buyer" value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="Name or search contacts" className="h-11 lg:h-9" autoComplete="off" aria-invalid={!!errors.buyer} aria-describedby={errors.buyer ? "buyer-msg" : undefined} />
              {errors.buyer && <p id="buyer-msg" className="text-xs text-destructive">{errors.buyer}</p>}
            </div>
            <MoneyField
              id="price" label="Sale price" value={price} onChange={setPrice} error={errors.price}
              hint={belowMin ? `Below your minimum price of ${formatPeso(watch.minPrice)}.` : undefined}
            />
            <div className="grid grid-cols-2 gap-3">
              <MoneyField id="shipping" label="Shipping" value={shipping} onChange={setShipping} error={errors.shipping} />
              <MoneyField id="fees" label="Fees" value={fees} onChange={setFees} error={errors.fees} />
            </div>
            <MoneyField id="tradein" label="Trade-in credit (optional)" value={tradeIn} onChange={setTradeIn} error={errors.tradeIn} />
            <div className="space-y-1.5">
              <Label htmlFor="method">Payment method</Label>
              <select id="method" value={method} onChange={(e) => setMethod(e.target.value)} className="h-11 w-full rounded-md border bg-transparent px-2 text-base lg:h-9 lg:text-sm">
                {["Bank transfer", "Cash", "GCash", "Card"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="mx-4 mb-4 rounded-lg border bg-muted/50 p-4 text-sm">
            <dl className="space-y-1.5">
              {watch.ownership === "owned" ? (
                <Row label="Your cost" value={formatPeso(watch.costBasis)} />
              ) : (
                <Row label="Consignor payout" value={formatPeso(watch.payout)} />
              )}
              <Row label="Shipping and fees" value={formatPeso(saleCosts)} />
              {deposit > 0 && <Row label="Deposit already paid" value={formatPeso(deposit)} />}
              {tradeC ? <Row label="Trade-in credit" value={formatPeso(tradeC)} /> : null}
              <Row label="To collect now" value={toCollect === null ? "–" : formatPeso(toCollect)} />
            </dl>
          </div>

          <SheetFooter className="sticky bottom-0 mt-auto border-t bg-background pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="flex items-baseline justify-between">
              <span className="font-medium">{watch.ownership === "owned" ? "Profit" : "Your commission, after costs"}</span>
              <span className={cn("text-2xl font-semibold tracking-tight", profit !== null && profit < 0 ? "text-destructive" : "text-gold")}>
                {profit === null ? "–" : formatPeso(profit)}
              </span>
            </div>
            <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-12 flex-1 lg:h-9" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" className="h-12 flex-1 lg:h-9">Record sale</Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
