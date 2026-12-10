import { describe, expect, it } from "vitest";
import { dashboardFigures, saleProfit, watches, sales, type Watch } from "./sample-data";

describe("prototype dashboard figures", () => {
  const f = dashboardFigures(watches, sales, 1850000);

  it("counts only owned available or reserved watches as inventory", () => {
    // w1, w2, w4, w5, w11: consigned (w3, w7), incoming (w6), sold and archived are excluded.
    expect(f.inventoryUnits).toBe(5);
    expect(f.inventoryCost).toBe((615000 + 268000 + 342000 + 238000 + 31500) * 100);
  });

  it("keeps consignment and incoming separate", () => {
    expect(f.consignedUnits).toBe(2);
    expect(f.incomingUnits).toBe(1);
    expect(f.incomingCost).toBe(588000 * 100);
  });

  it("counts consigned sales as commission only, and reservations not as sales", () => {
    expect(f.totalSales).toBe((1010000 + 238000 + 258000) * 100);
    expect(f.revenue).toBe((1010000 + 238000 + 30000) * 100);
    expect(f.grossProfit).toBe((105000 + 40000 + 30000) * 100);
    expect(f.netProfit).toBe(f.grossProfit - 1850000 - (1500 + 450 + 350) * 100);
    expect(f.reserved).toBe(2);
  });
});

describe("saleProfit", () => {
  const owned = watches.find((w) => w.id === "w1") as Watch;
  const consigned = watches.find((w) => w.id === "w3") as Watch;
  it("owned: price − cost basis − sale costs", () => {
    expect(saleProfit(owned, 72500000, 35000)).toBe(72500000 - 61500000 - 35000);
  });
  it("consigned: commission − sale costs", () => {
    expect(saleProfit(consigned, 20500000, 0)).toBe(20500000 - 18200000);
  });
});
