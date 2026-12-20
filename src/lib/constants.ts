// Labels shown on screen and the app's fixed numbers, in ONE place (from M4).
// (Which values are allowed, like "EUR" | "USD", lives in the Zod schemas;
// this file only says how to show them.)
import type { AccountType } from "@/lib/schemas/account";
import type { Currency } from "@/lib/schemas/common";

export const CURRENCY_INFO: Record<Currency, { symbol: string; name: string; label: string }> = {
  EUR: { symbol: "€", name: "euros", label: "Euros (€)" },
  USD: { symbol: "$", name: "dollars", label: "Dollars ($)" },
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  bank: "Bank",
  savings: "Savings",
  cash: "Cash",
};

// After two weeks without checking, an account's balance is probably out of date
export const STALE_AFTER_DAYS = 14;

export const IOU_DIRECTION_LABELS = {
  owedToMe: "They owe me",
  iOwe: "I owe them",
} as const;

// A new IOU is due two weeks after the day it's lent, unless you change it
export const DEFAULT_DUE_IN_DAYS = 14;
