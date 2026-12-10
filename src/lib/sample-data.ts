// Prototype sample data (Milestone 1). Replaced by database records in Milestone 3.
import { type Centavos, sum } from "./money";

export type Ownership = "owned" | "consigned";
export type Status = "incoming" | "available" | "reserved" | "sold" | "archived";

export type Watch = {
  id: string;
  brand: string;
  model: string;
  reference: string;
  dial: string;
  dialHex: string;
  condition: "Unworn" | "Excellent" | "Very good" | "Good";
  boxPapers: "Full set" | "Watch only" | "Box only" | "Papers only";
  year: number;
  ownership: Ownership;
  status: Status;
  costBasis: Centavos; // owned: purchase + capitalised costs. Consigned: 0.
  payout: Centavos; // consigned: agreed consignor payout. Owned: 0.
  asking: Centavos;
  minPrice: Centavos;
  contact: string; // supplier or consignor
  acquiredOn: string; // YYYY-MM-DD
};

const p = (pesos: number): Centavos => pesos * 100;

export const watches: Watch[] = [
  { id: "w1", brand: "Rolex", model: "Submariner Date", reference: "126610LN", dial: "Black", dialHex: "#111111", condition: "Excellent", boxPapers: "Full set", year: 2022, ownership: "owned", status: "available", costBasis: p(615000), payout: 0, asking: p(725000), minPrice: p(690000), contact: "Marco Dizon", acquiredOn: "2026-10-02" },
  { id: "w2", brand: "Omega", model: "Speedmaster Professional", reference: "310.30.42.50.01.001", dial: "Black", dialHex: "#1a1a1a", condition: "Very good", boxPapers: "Full set", year: 2021, ownership: "owned", status: "reserved", costBasis: p(268000), payout: 0, asking: p(325000), minPrice: p(305000), contact: "Lia Ramos", acquiredOn: "2026-09-14" },
  { id: "w3", brand: "Tudor", model: "Black Bay 58", reference: "M79030B-0001", dial: "Navy blue", dialHex: "#1d2b4a", condition: "Excellent", boxPapers: "Full set", year: 2023, ownership: "consigned", status: "available", costBasis: 0, payout: p(182000), asking: p(205000), minPrice: p(195000), contact: "Paolo Santos", acquiredOn: "2026-11-03" },
  { id: "w4", brand: "Cartier", model: "Santos Medium", reference: "WSSA0029", dial: "Silver", dialHex: "#d8d6d0", condition: "Unworn", boxPapers: "Full set", year: 2024, ownership: "owned", status: "available", costBasis: p(342000), payout: 0, asking: p(398000), minPrice: p(380000), contact: "Bea Lim", acquiredOn: "2026-11-20" },
  { id: "w5", brand: "Grand Seiko", model: "Snowflake", reference: "SBGA211", dial: "White", dialHex: "#eeeeea", condition: "Very good", boxPapers: "Watch only", year: 2019, ownership: "owned", status: "available", costBasis: p(238000), payout: 0, asking: p(285000), minPrice: p(268000), contact: "Marco Dizon", acquiredOn: "2026-06-11" },
  { id: "w6", brand: "Rolex", model: "Datejust 41", reference: "126334", dial: "Wimbledon", dialHex: "#4a4f4a", condition: "Excellent", boxPapers: "Full set", year: 2020, ownership: "owned", status: "incoming", costBasis: p(588000), payout: 0, asking: p(675000), minPrice: p(650000), contact: "HK Supplier Co.", acquiredOn: "2026-12-05" },
  { id: "w7", brand: "Patek Philippe", model: "Aquanaut", reference: "5167A-001", dial: "Black", dialHex: "#202020", condition: "Very good", boxPapers: "Full set", year: 2018, ownership: "consigned", status: "reserved", costBasis: 0, payout: p(2350000), asking: p(2550000), minPrice: p(2480000), contact: "Ramon Tan", acquiredOn: "2026-10-28" },
  { id: "w8", brand: "Omega", model: "Seamaster 300M", reference: "210.30.42.20.03.001", dial: "Blue", dialHex: "#1f3d78", condition: "Good", boxPapers: "Box only", year: 2019, ownership: "owned", status: "sold", costBasis: p(198000), payout: 0, asking: p(245000), minPrice: p(230000), contact: "Lia Ramos", acquiredOn: "2026-08-01" },
  { id: "w9", brand: "Rolex", model: "GMT-Master II", reference: "126710BLNR", dial: "Black", dialHex: "#141414", condition: "Excellent", boxPapers: "Full set", year: 2021, ownership: "owned", status: "sold", costBasis: p(905000), payout: 0, asking: p(1020000), minPrice: p(980000), contact: "Marco Dizon", acquiredOn: "2026-09-02" },
  { id: "w10", brand: "Tudor", model: "Pelagos 39", reference: "M25407N-0001", dial: "Black", dialHex: "#16181b", condition: "Unworn", boxPapers: "Full set", year: 2024, ownership: "consigned", status: "sold", costBasis: 0, payout: p(228000), asking: p(262000), minPrice: p(250000), contact: "Paolo Santos", acquiredOn: "2026-10-10" },
  { id: "w11", brand: "Seiko", model: "Prospex Alpinist", reference: "SPB121", dial: "Green", dialHex: "#1f3b2c", condition: "Very good", boxPapers: "Full set", year: 2020, ownership: "owned", status: "available", costBasis: p(31500), payout: 0, asking: p(42000), minPrice: p(38000), contact: "Bea Lim", acquiredOn: "2026-04-22" },
  { id: "w12", brand: "IWC", model: "Portugieser Chronograph", reference: "IW371605", dial: "Blue", dialHex: "#22325a", condition: "Excellent", boxPapers: "Papers only", year: 2022, ownership: "owned", status: "archived", costBasis: p(395000), payout: 0, asking: p(455000), minPrice: p(430000), contact: "Lia Ramos", acquiredOn: "2026-02-14" },
];

export type Sale = {
  id: string;
  watchId: string;
  buyer: string;
  date: string;
  price: Centavos;
  saleCosts: Centavos; // shipping, fees: expenses linked to the sale
  method: "Bank transfer" | "Cash" | "GCash" | "Card";
};

export const sales: Sale[] = [
  { id: "s1", watchId: "w9", buyer: "Joel Cruz", date: "2026-12-06", price: p(1010000), saleCosts: p(1500), method: "Bank transfer" },
  { id: "s2", watchId: "w8", buyer: "Andrea Go", date: "2026-12-02", price: p(238000), saleCosts: p(450), method: "GCash" },
  { id: "s3", watchId: "w10", buyer: "Miguel Reyes", date: "2026-12-01", price: p(258000), saleCosts: p(350), method: "Cash" },
];

/** Monthly sales and net profit for the trend chart, in centavos (Jan–Dec 2026). */
export const trend = [
  [1840000, 212000], [2210000, 254000], [1960000, 198000], [2480000, 301000],
  [2150000, 244000], [2890000, 352000], [2630000, 318000], [3120000, 371000],
  [2780000, 326000], [3340000, 402000], [3050000, 361000], [1506000, 146200],
].map(([s, n], i) => ({ month: new Date(2026, i, 1).toLocaleString("en-PH", { month: "short" }), sales: p(s), net: p(n) }));

export const operatingExpensesThisMonth: Centavos = p(18500);

export const getWatch = (id: string) => watches.find((w) => w.id === id);
export const watchName = (w: Watch) => `${w.brand} ${w.model}`;

/** Dashboard figures, following FINANCIAL_RULES.md. */
export function dashboardFigures(ws: readonly Watch[], ss: readonly Sale[], opex: Centavos) {
  const owned = ws.filter((w) => w.ownership === "owned");
  const inStock = owned.filter((w) => w.status === "available" || w.status === "reserved");
  const incoming = owned.filter((w) => w.status === "incoming");
  const consignStock = ws.filter((w) => w.ownership === "consigned" && (w.status === "available" || w.status === "reserved"));
  const lines = ss.map((s) => {
    const w = ws.find((x) => x.id === s.watchId)!;
    const revenue = w.ownership === "owned" ? s.price : s.price - w.payout;
    return { gmv: s.price, revenue, cogs: w.costBasis, saleCosts: s.saleCosts };
  });
  const revenue = sum(lines.map((l) => l.revenue));
  const grossProfit = revenue - sum(lines.map((l) => l.cogs));
  return {
    inventoryUnits: inStock.length,
    inventoryCost: sum(inStock.map((w) => w.costBasis)),
    inventoryValue: sum(inStock.map((w) => w.asking)),
    totalSales: sum(lines.map((l) => l.gmv)),
    revenue,
    grossProfit,
    // Operating expenses include sale costs (FINANCIAL_RULES.md).
    netProfit: grossProfit - opex - sum(lines.map((l) => l.saleCosts)),
    reserved: ws.filter((w) => w.status === "reserved").length,
    incomingUnits: incoming.length,
    incomingCost: sum(incoming.map((w) => w.costBasis)),
    consignedUnits: consignStock.length,
    consignedValue: sum(consignStock.map((w) => w.asking)),
  };
}

/** Live profit shown in the Record sale sheet: revenue for the sale − cost basis − its sale costs. */
export function saleProfit(w: Watch, price: Centavos, saleCosts: Centavos): Centavos {
  const revenue = w.ownership === "owned" ? price : price - w.payout;
  return revenue - w.costBasis - saleCosts;
}

/** Deposits received on active reservations (a liability, not revenue). */
export const deposits: Record<string, Centavos> = { w2: p(100000), w7: p(1000000) };
