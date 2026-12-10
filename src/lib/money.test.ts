import { describe, expect, it } from "vitest";
import { applyBasisPoints, formatPeso, parsePesos, sum } from "./money";

describe("parsePesos", () => {
  it("parses whole pesos, centavos, commas and the peso sign", () => {
    expect(parsePesos("1250")).toBe(125000);
    expect(parsePesos("1,250.5")).toBe(125050);
    expect(parsePesos("₱1,250.50")).toBe(125050);
    expect(parsePesos("PHP 99.99")).toBe(9999);
    expect(parsePesos("0.1")).toBe(10);
    expect(parsePesos("-50")).toBe(-5000);
  });

  it("is exact where floats are not (0.1 + 0.2)", () => {
    expect(sum([parsePesos("0.10"), parsePesos("0.20")])).toBe(parsePesos("0.30"));
  });

  it("rejects junk and more than two decimals", () => {
    for (const bad of ["", "abc", "1.234", "1e5", "12.3.4"]) expect(() => parsePesos(bad)).toThrow(RangeError);
  });
});

describe("formatPeso", () => {
  it("formats with grouping and optional centavos", () => {
    expect(formatPeso(125000)).toBe("₱1,250");
    expect(formatPeso(125050)).toBe("₱1,250.50");
    expect(formatPeso(125000, { showCentavos: true })).toBe("₱1,250.00");
    expect(formatPeso(-5000)).toBe("−₱50");
  });

  it("refuses fractional centavos", () => {
    expect(() => formatPeso(10.5)).toThrow(RangeError);
  });
});

describe("applyBasisPoints", () => {
  it("computes commission and rounds half up once", () => {
    expect(applyBasisPoints(10000000, 1250)).toBe(1250000); // 12.5% of ₱100,000
    expect(applyBasisPoints(333, 5000)).toBe(167); // 1.665 → 1.67
    expect(applyBasisPoints(-333, 5000)).toBe(-167);
    expect(applyBasisPoints(1, 4999)).toBe(0);
  });
});

describe("sum", () => {
  it("adds centavos and rejects floats", () => {
    expect(sum([100, 250, 5])).toBe(355);
    expect(sum([])).toBe(0);
    expect(() => sum([1.5])).toThrow(RangeError);
  });
});
