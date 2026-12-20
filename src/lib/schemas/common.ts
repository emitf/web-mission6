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
