// Money maths and formatting (from M4's utils/money.js).
//
// Everything is calculated in CENTS (whole numbers), because decimals in
// JavaScript are not exact: 0.1 + 0.2 === 0.30000000000000004.
// 12.5 € becomes 1250 cents, we add and subtract whole numbers,
// and only turn it back into euros when we show or save it.
import type { Currency } from "@/lib/schemas/common";

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

// The currency we are NOT showing (only euros and dollars exist in the app)
export function otherCurrency(currency: Currency): Currency {
  return currency === "EUR" ? "USD" : "EUR";
}

// Converts cents from one currency to the display currency.
// `rate` = how much 1 unit of the other currency is worth in the display one.
// Returns null when we need a rate we don't have.
export function toDisplayCents(
  cents: number,
  currency: Currency,
  displayCurrency: Currency,
  rate: number | null,
): number | null {
  if (currency === displayCurrency) return cents;
  if (rate === null) return null;
  return Math.round(cents * rate);
}

// Adds up cents; null if any of them couldn't be converted (no rate)
export function sumCents(values: (number | null)[]): number | null {
  return values.includes(null) ? null : (values as number[]).reduce((total, c) => total + c, 0);
}

// Spanish format, as my bank shows it: 1.057,65 €
// (useGrouping "always" because Spanish normally skips the dot in 4-digit numbers)
function formatter(currency: Currency) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol", // "$" instead of "US$"
    useGrouping: "always",
  });
}

export function formatMoney(cents: number, currency: Currency, { sign = false } = {}): string {
  const text = formatter(currency).format(cents / 100);
  return sign && cents > 0 ? `+${text}` : text;
}

// Splits "1.057,65 €" into three pieces — "1.057", ",65" and " €" — so the big
// total can show the cents in grey. (In Spanish the € goes AFTER the cents.)
export function splitMoney(cents: number, currency: Currency) {
  let whole = "";
  let decimals = "";
  let symbol = "";
  let seenDecimals = false;
  for (const part of formatter(currency).formatToParts(cents / 100)) {
    if (part.type === "decimal" || part.type === "fraction") {
      decimals += part.value;
      seenDecimals = true;
    } else if (seenDecimals) {
      symbol += part.value;
    } else {
      whole += part.value;
    }
  }
  return { whole, decimals, symbol };
}
