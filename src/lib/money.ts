// Money maths (from M4).
//
// Everything is calculated in CENTS (whole numbers), because decimals in
// JavaScript are not exact: 0.1 + 0.2 === 0.30000000000000004.
// 12.5 € becomes 1250 cents, we add and subtract whole numbers,
// and only turn it back into euros when we show or save it.

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}
