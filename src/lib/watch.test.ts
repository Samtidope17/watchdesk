import { describe, expect, it } from "vitest";
import { costBasis, dashboardFigures, monthlyTrend, saleProfit, todayIn, type Sale, type Watch } from "./watch";

const p = (pesos: number) => pesos * 100;
const watch = (over: Partial<Watch>): Watch => ({
  id: Math.random().toString(36), brand: "Rolex", model: "Sub", reference: "", year: null, dial: "", condition: null,
  box_papers: "Full set", ownership: "owned", status: "available", purchase_cost_cents: 0, other_costs_cents: 0,
  consignor_payout_cents: 0, asking_cents: null, min_price_cents: null, supplier: "", acquired_on: "2026-11-01", notes: "",
  created_at: "", ...over,
});
const sale = (over: Partial<Sale>): Sale => ({
  id: Math.random().toString(36), watch_id: "x", buyer_name: "A", sold_on: "2026-12-05", payment_method: "Cash",
  price_cents: 0, shipping_cents: 0, fees_cents: 0, trade_in_cents: 0, trade_in_watch_id: null, ownership: "owned",
  cost_basis_cents: 0, consignor_payout_cents: 0, profit_cents: 0, voided_at: null, ...over,
});

describe("FINANCIAL_RULES.md worked example", () => {
  it("owned: bought ₱20,000, polished ₱1,500, sold ₱30,000, courier ₱350 → profit ₱8,150", () => {
    const w = watch({ purchase_cost_cents: p(20000), other_costs_cents: p(1500) });
    expect(costBasis(w)).toBe(p(21500));
    expect(saleProfit(w, p(30000), p(350))).toBe(p(8150));
  });
  it("consigned: payout ₱40,000, sold ₱46,000 → commission ₱6,000", () => {
    const w = watch({ ownership: "consigned", consignor_payout_cents: p(40000) });
    expect(saleProfit(w, p(46000), 0)).toBe(p(6000));
  });
  it("keeps centavos exact", () => {
    const w = watch({ purchase_cost_cents: 10 });
    expect(saleProfit(w, 30, 10)).toBe(10); // 0.30 − 0.10 − 0.10, no float drift
  });
});

describe("dashboardFigures", () => {
  const ws = [
    watch({ status: "available", purchase_cost_cents: p(100), asking_cents: p(150) }),
    watch({ status: "reserved", purchase_cost_cents: p(200), other_costs_cents: p(10), asking_cents: p(300) }),
    watch({ status: "incoming", purchase_cost_cents: p(500) }),
    watch({ status: "available", ownership: "consigned", consignor_payout_cents: p(900), asking_cents: p(1000) }),
    watch({ status: "sold", purchase_cost_cents: p(50) }),
    watch({ status: "archived", purchase_cost_cents: p(70) }),
  ];
  const ss = [
    sale({ price_cents: p(300), cost_basis_cents: p(200), shipping_cents: p(5), profit_cents: p(95) }),
    sale({ ownership: "consigned", price_cents: p(1000), consignor_payout_cents: p(900), profit_cents: p(100) }),
    sale({ price_cents: p(999), cost_basis_cents: p(1), profit_cents: p(998), voided_at: "2026-12-06" }),
    sale({ price_cents: p(400), cost_basis_cents: p(100), profit_cents: p(300), sold_on: "2026-11-30" }),
  ];
  const f = dashboardFigures(ws, ss, "2026-12");

  it("counts only owned available or reserved watches as inventory (reserved is not sold)", () => {
    expect(f.inventoryUnits).toBe(2);
    expect(f.inventoryCost).toBe(p(310));
    expect(f.inventoryValue).toBe(p(450));
    expect(f.reserved).toBe(1);
  });
  it("keeps consignment and incoming out of inventory cost", () => {
    expect(f.consignedUnits).toBe(1);
    expect(f.consignedValue).toBe(p(1000));
    expect(f.incomingUnits).toBe(1);
    expect(f.incomingCost).toBe(p(500));
  });
  it("counts this month's live sales only; consigned revenue is the commission", () => {
    expect(f.soldUnits).toBe(2);
    expect(f.totalSales).toBe(p(1300));
    expect(f.revenue).toBe(p(400));
    expect(f.grossProfit).toBe(p(200));
    expect(f.netProfit).toBe(p(195));
  });
  it("builds a 6-month trend ending this month", () => {
    const t = monthlyTrend(ss, "2026-12");
    expect(t).toHaveLength(6);
    expect(t.at(-1)).toMatchObject({ month: "Dec", sales: p(1300), net: p(195) });
    expect(t.at(-2)).toMatchObject({ month: "Nov", sales: p(400), net: p(300) });
    expect(monthlyTrend([], "2026-02").map((m) => m.month)).toEqual(["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"]);
  });
});

describe("todayIn", () => {
  it("a sale at 11:30 PM Manila time lands on the Manila date", () => {
    expect(todayIn("Asia/Manila", new Date("2026-12-10T15:30:00Z"))).toBe("2026-12-10"); // 11:30 PM Manila
    expect(todayIn("Asia/Manila", new Date("2026-12-10T16:30:00Z"))).toBe("2026-12-11"); // 12:30 AM next day
  });
});
