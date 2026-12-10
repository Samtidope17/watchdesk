// Watches and sales as stored in the database (bigint centavos arrive as JSON numbers).
import { sum, type Centavos } from "./money";

export type Ownership = "owned" | "consigned";
export type Status = "incoming" | "available" | "reserved" | "sold" | "archived";
export const conditions = ["Unworn", "Excellent", "Very good", "Good", "Fair"] as const;
export const boxPapersOptions = ["Full set", "Watch only", "Box only", "Papers only"] as const;
export const paymentMethods = ["Bank transfer", "Cash", "GCash", "Maya", "Card", "Other"] as const;

export type Watch = {
  id: string;
  brand: string;
  model: string;
  reference: string;
  year: number | null;
  dial: string;
  condition: (typeof conditions)[number] | null;
  box_papers: (typeof boxPapersOptions)[number];
  ownership: Ownership;
  status: Status;
  purchase_cost_cents: Centavos;
  other_costs_cents: Centavos;
  consignor_payout_cents: Centavos;
  asking_cents: Centavos | null;
  min_price_cents: Centavos | null;
  supplier: string;
  acquired_on: string; // YYYY-MM-DD
  notes: string;
  created_at: string;
};

export type Sale = {
  id: string;
  watch_id: string;
  buyer_name: string;
  sold_on: string;
  payment_method: string;
  price_cents: Centavos;
  shipping_cents: Centavos;
  fees_cents: Centavos;
  trade_in_cents: Centavos;
  trade_in_watch_id: string | null;
  ownership: Ownership;
  cost_basis_cents: Centavos;
  consignor_payout_cents: Centavos;
  profit_cents: Centavos;
  voided_at: string | null;
};

export const watchName = (w: Pick<Watch, "brand" | "model">) => `${w.brand} ${w.model}`;

/** Purchase price + capitalised costs (service, polish, inbound shipping). */
export const costBasis = (w: Pick<Watch, "purchase_cost_cents" | "other_costs_cents">): Centavos =>
  sum([w.purchase_cost_cents, w.other_costs_cents]);

/**
 * Profit per sale (FINANCIAL_RULES.md): revenue − cost basis − sale costs, where revenue is the price for an
 * owned watch and price − consignor payout for a consigned one. The database computes the same formula
 * in sales.profit_cents; supabase/tests checks they agree.
 */
export function saleProfit(w: Pick<Watch, "purchase_cost_cents" | "other_costs_cents" | "consignor_payout_cents">, price: Centavos, saleCosts: Centavos): Centavos {
  return sum([price, -w.consignor_payout_cents, -costBasis(w), -saleCosts]);
}

/** Today's date (YYYY-MM-DD) in a time zone. Sales and periods use the workspace time zone. */
export const todayIn = (timeZone: string, now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Dashboard figures for one month (sold_on starting with "YYYY-MM"), following FINANCIAL_RULES.md. */
export function dashboardFigures(ws: readonly Watch[], allSales: readonly Sale[], month: string) {
  const owned = ws.filter((w) => w.ownership === "owned");
  const inStock = owned.filter((w) => w.status === "available" || w.status === "reserved");
  const incoming = owned.filter((w) => w.status === "incoming");
  const consignStock = ws.filter((w) => w.ownership === "consigned" && (w.status === "available" || w.status === "reserved"));
  const ss = allSales.filter((s) => !s.voided_at && s.sold_on.startsWith(month));
  const revenue = sum(ss.map((s) => s.price_cents - s.consignor_payout_cents));
  const grossProfit = revenue - sum(ss.map((s) => s.cost_basis_cents));
  return {
    soldUnits: ss.length,
    inventoryUnits: inStock.length,
    inventoryCost: sum(inStock.map(costBasis)),
    inventoryValue: sum(inStock.map((w) => w.asking_cents ?? 0)),
    totalSales: sum(ss.map((s) => s.price_cents)),
    revenue,
    grossProfit,
    // Expenses arrive in Milestone 4; until then net profit = profit after each sale's own costs.
    netProfit: sum(ss.map((s) => s.profit_cents)),
    reserved: ws.filter((w) => w.status === "reserved").length,
    incomingUnits: incoming.length,
    incomingCost: sum(incoming.map(costBasis)),
    consignedUnits: consignStock.length,
    consignedValue: sum(consignStock.map((w) => w.asking_cents ?? 0)),
  };
}

/** Sales and profit per month for the last `months` months ending at `month` ("YYYY-MM"). */
export function monthlyTrend(allSales: readonly Sale[], month: string, months = 6) {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (months - 1 - i), 1));
    const key = d.toISOString().slice(0, 7);
    const ss = allSales.filter((s) => !s.voided_at && s.sold_on.startsWith(key));
    return {
      month: d.toLocaleString("en-PH", { month: "short", timeZone: "UTC" }),
      sales: sum(ss.map((s) => s.price_cents)),
      net: sum(ss.map((s) => s.profit_cents)),
    };
  });
}
