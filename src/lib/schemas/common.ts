// Small building blocks that every other schema reuses (from M4).
// These schemas are the single source of truth for what valid data is:
// the Route Handlers use them to check what arrives in a request, and the
// forms (stage 4) will use the same ones to check what the user types.
import { z } from "zod";
import { today } from "@/lib/dates";

export const CURRENCIES = ["EUR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const currencySchema = z.enum(CURRENCIES, { error: "Choose euros or dollars" });

// "Has at most 2 decimals" = multiplying by 100 gives a whole number of cents.
// (A tiny tolerance, because 0.1 * 100 is 10.000000000000002 in JavaScript.)
function hasAtMostTwoDecimals(value: number) {
  return Math.abs(Math.round(value * 100) - value * 100) < 1e-9;
}

// Any amount of money: can be 0 or negative (an overdrawn bank account)
export const balanceSchema = z
  .number({ error: "Enter a number" })
  .refine(Number.isFinite, { error: "Enter a real number" })
  .refine(hasAtMostTwoDecimals, { error: "Use at most 2 decimals (cents)" });

// A positive amount (what someone owes)
export const amountSchema = balanceSchema.refine((value) => value > 0, {
  error: "The amount must be greater than 0",
});

// A real calendar date in ISO format: "2026-12-20"
export const isoDateSchema = z.iso.date({ error: "Enter a valid date (YYYY-MM-DD)" });

// Things that already happened can't be in the future.
// ISO dates can be compared as text: "2026-11-01" < "2026-12-20".
export const pastDateSchema = isoDateSchema.refine((date) => date <= today(), {
  error: "The date can't be in the future",
});

// ---------- Only for forms (from M4) ----------

// Forms accept Spanish numbers. JavaScript only understands "1607.65", so:
//   "12,50"    → "12.50"
//   "1.607,65" → "1607.65"  (if there's a comma, the dots are thousands)
//   "2.450"    → "2450"     (dot + exactly 3 digits = thousands: money never
//                            has 3 decimals, so this can't be a decimal point)
//   "12.50"    → "12.50"    (otherwise a dot is a normal decimal point)
export function toDotDecimal(text: string): string {
  const value = text.trim();
  if (value.includes(",")) return value.replaceAll(".", "").replace(",", ".");
  if (/^-?\d{1,3}(\.\d{3})+$/.test(value)) return value.replaceAll(".", "");
  return value;
}

// HTML inputs always give text, so this turns what you typed into a number
// before the normal rule checks it. An empty box becomes undefined (not 0,
// which is what Number("") gives), so you see "Enter a number".
// Only in forms: the API must always receive real numbers.
export function formNumber<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (value) =>
      typeof value === "string" ? (value.trim() === "" ? undefined : Number(toDotDecimal(value))) : value,
    schema,
  );
}

// Cents → the text a form box starts with, Spanish style: 4750 → "47,50"
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

// By default Zod skips the cross-field rules (.refine) while ANY field still has
// an error, so an empty form would show "Enter a number" but not the other
// problems until that was fixed. With `when`, a rule runs as soon as the fields
// IT uses are fine: submitting an empty form shows every error at once.
export function onlyNeeds(...fields: string[]) {
  return {
    when: (payload: { issues: { path?: PropertyKey[] }[] }) =>
      payload.issues.every((issue) => !fields.includes(String(issue.path?.[0]))),
  };
}
