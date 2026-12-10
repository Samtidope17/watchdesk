"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { recordSale, type ActionResult } from "@/app/(app)/actions";
import { pesoInput } from "@/components/watch-form";
import { formatPeso, parsePesos, sum, type Centavos } from "@/lib/money";
import { costBasis, paymentMethods, saleProfit, todayIn, watchName, type Watch } from "@/lib/watch";
import { cn } from "@/lib/utils";

function readPesos(v: string): Centavos | null {
  if (!v.trim()) return 0;
  try {
    return parsePesos(v);
  } catch {
    return null;
  }
}

function MoneyField({ id, name, label, value, onChange, error, hint }: {
  id: string; name: string; label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">₱</span>
        <Input
          id={id}
          name={name}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className="h-12 pl-7 text-base lg:h-10"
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
  const [price, setPrice] = useState(pesoInput(watch.asking_cents));
  const [shipping, setShipping] = useState("");
  const [fees, setFees] = useState("");
  const [tradeIn, setTradeIn] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [state, action, pending] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const res = await recordSale(watch.id, prev, fd);
    if (res?.id && !res.error) {
      setOpen(false);
      toast.success(`Sale of ${watchName(watch)} recorded`, { description: `${formatPeso(readPesos(String(fd.get("price"))) ?? 0)} from ${buyer.trim()}.` });
    }
    return res;
  }, undefined);
  const server = state?.fieldErrors ?? {};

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
  // Server messages are shown but don't block: the next submit re-checks them.
  const valid = !Object.values(errors).some(Boolean) && priceC !== null && shippingC !== null && feesC !== null && tradeC !== null;
  const saleCosts = valid ? sum([shippingC, feesC]) : 0;
  const profit = valid ? saleProfit(watch, priceC, saleCosts) : null;
  const toCollect = valid ? priceC - tradeC - deposit : null;
  const belowMin = priceC !== null && priceC > 0 && watch.min_price_cents !== null && priceC < watch.min_price_cents;

  const submit = (e: React.FormEvent) => {
    setSubmitted(true);
    if (!buyer.trim() || !valid) e.preventDefault();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="lg" className="h-12 w-full text-base sm:w-auto lg:h-10 lg:text-sm">Record sale</Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <form action={action} onSubmit={submit} noValidate className="flex min-h-full flex-col">
          <SheetHeader className="border-b">
            <SheetTitle>Record sale</SheetTitle>
            <SheetDescription>{[watchName(watch), watch.reference].filter(Boolean).join(" · ")}</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-4">
            {state?.error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{state.error}</p>}
            <div className="space-y-1.5">
              <Label htmlFor="buyer">Buyer</Label>
              <Input id="buyer" name="buyer" value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="Buyer’s name" className="h-12 text-base lg:h-10" autoComplete="off" autoCapitalize="words" aria-invalid={!!errors.buyer} aria-describedby={errors.buyer ? "buyer-msg" : undefined} />
              {errors.buyer && <p id="buyer-msg" className="text-xs text-destructive">{errors.buyer}</p>}
            </div>
            <MoneyField
              id="price" name="price" label="Sale price" value={price} onChange={setPrice} error={errors.price}
              hint={belowMin ? `Below your lowest price of ${formatPeso(watch.min_price_cents ?? 0)}.` : undefined}
            />
            <div className="grid grid-cols-2 gap-3">
              <MoneyField id="shipping" name="shipping" label="Shipping" value={shipping} onChange={setShipping} error={errors.shipping} />
              <MoneyField id="fees" name="fees" label="Fees" value={fees} onChange={setFees} error={errors.fees} />
            </div>
            <MoneyField id="tradein" name="trade_in" label="Trade-in credit (optional)" value={tradeIn} onChange={setTradeIn} error={errors.tradeIn} />
            {tradeC ? (
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-3">
                  <Input name="trade_in_brand" aria-label="Trade-in brand" placeholder="Trade-in brand" className="h-12 text-base lg:h-10" aria-invalid={!!server.trade_in_brand} />
                  <Input name="trade_in_model" aria-label="Trade-in model" placeholder="Model" className="h-12 text-base lg:h-10" aria-invalid={!!server.trade_in_brand} />
                </div>
                <p className={cn("text-xs", server.trade_in_brand ? "text-destructive" : "text-muted-foreground")}>
                  {server.trade_in_brand ?? `The trade-in goes into your stock with a cost of ${formatPeso(tradeC)}.`}
                </p>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="method">Paid by</Label>
                <select id="method" name="method" defaultValue="Bank transfer" className="h-12 w-full rounded-md border border-input bg-card px-2 text-base lg:h-10 lg:text-sm">
                  {paymentMethods.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sold_on">Date sold</Label>
                <Input id="sold_on" name="sold_on" type="date" defaultValue={todayIn("Asia/Manila")} className="h-12 text-base lg:h-10" aria-invalid={!!server.sold_on} />
              </div>
            </div>
          </div>

          <div className="mx-4 mb-4 rounded-lg border bg-muted/50 p-4 text-sm">
            <dl className="space-y-1.5">
              {watch.ownership === "owned" ? (
                <Row label="Your cost" value={formatPeso(costBasis(watch))} />
              ) : (
                <>
                  <Row label="Consignor payout" value={formatPeso(watch.consignor_payout_cents)} />
                  {watch.other_costs_cents > 0 && <Row label="Extra costs" value={formatPeso(watch.other_costs_cents)} />}
                </>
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
            <Button type="submit" disabled={pending} className="h-12 flex-1 lg:h-9">{pending ? "Saving…" : "Record sale"}</Button>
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
