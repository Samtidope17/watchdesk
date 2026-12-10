// Money is always whole centavos in a safe integer. Never a float. See FINANCIAL_RULES.md.
export type Centavos = number;

function assertCentavos(n: number, what = "amount"): asserts n is Centavos {
  if (!Number.isSafeInteger(n)) throw new RangeError(`${what} must be a whole number of centavos, got ${n}`);
}

/** Parse user input like "1,250.5" or "₱1250.50" into centavos, without floating-point math. */
export function parsePesos(input: string): Centavos {
  const s = input.trim().replace(/[₱,\s]/g, "").replace(/^PHP/i, "");
  const m = /^(-)?(\d+)(?:\.(\d{0,2}))?$/.exec(s);
  if (!m) throw new RangeError(`Not a valid peso amount: "${input}"`);
  const [, sign, whole, frac = ""] = m;
  const value = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  assertCentavos(value);
  return sign ? -value : value;
}

/** ₱1,250.50 style. Whole pesos drop the ".00" unless showCentavos is true. */
export function formatPeso(c: Centavos, { showCentavos = false } = {}): string {
  assertCentavos(c);
  const abs = Math.abs(c);
  const whole = Math.trunc(abs / 100).toLocaleString("en-PH");
  const cents = abs % 100;
  const tail = showCentavos || cents ? "." + String(cents).padStart(2, "0") : "";
  return (c < 0 ? "−₱" : "₱") + whole + tail;
}

export function sum(amounts: readonly Centavos[]): Centavos {
  let total = 0;
  for (const a of amounts) {
    assertCentavos(a);
    total += a;
  }
  assertCentavos(total, "total");
  return total;
}

/** amount × basisPoints / 10,000, rounded half up (away from zero) to the centavo. 12.5% = 1250 bps. */
export function applyBasisPoints(amount: Centavos, basisPoints: number): Centavos {
  assertCentavos(amount);
  assertCentavos(basisPoints, "basis points");
  const product = BigInt(amount) * BigInt(basisPoints);
  const neg = product < BigInt(0);
  const abs = neg ? -product : product;
  const rounded = (abs + BigInt(5000)) / BigInt(10000);
  const result = Number(neg ? -rounded : rounded);
  assertCentavos(result);
  return result;
}
