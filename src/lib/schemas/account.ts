// Accounts: a bank account, a savings account or cash.
// Like M4, Clear Count is "balance-first": you don't log transactions, you
// just say how much is in each account right now.
import { z } from "zod";
import { balanceSchema, currencySchema, formNumber, onlyNeeds, type Currency } from "./common";

export const ACCOUNT_TYPES = ["bank", "savings", "cash"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

const nameSchema = z
  .string({ error: "Write a name for the account" })
  .trim()
  .min(2, "The name needs at least 2 characters")
  .max(30, "Keep the name under 30 characters");

const typeSchema = z.enum(ACCOUNT_TYPES, { error: "Choose bank, savings or cash" });

// Only a bank account can be overdrawn (go below 0). A wallet can't hold less
// than nothing, and a savings account can't be overdrawn either.
export const NOT_NEGATIVE_MESSAGE = "Only bank accounts can be negative";
const noNegativeBalance = (account: { type: AccountType; balance: number }) =>
  account.type === "bank" || account.balance >= 0;
const noNegativeBalanceError = { error: NOT_NEGATIVE_MESSAGE, path: ["balance"] };

// ---------- What you send to create an account (POST /api/accounts) ----------
export const accountInputSchema = z
  .object({
    name: nameSchema,
    type: typeSchema,
    currency: currencySchema,
    balance: balanceSchema,
  })
  .refine(noNegativeBalance, noNegativeBalanceError);

export type AccountInput = z.infer<typeof accountInputSchema>;

// ---------- What you send to change an account (PATCH /api/accounts/[slug]) ----------
// Every field is optional (you only send what changes), but at least one is needed.
// The currency can't change: the old snapshots have this account's balance in that currency.
// strictObject rejects unknown fields, so sending { currency: "USD" } is an error
// instead of being silently ignored.
export const accountPatchSchema = z
  .strictObject(
    {
      name: nameSchema.optional(),
      type: typeSchema.optional(),
      balance: balanceSchema.optional(),
    },
    {
      error: (issue) =>
        issue.code === "unrecognized_keys"
          ? "You can only change the name, the type and the balance"
          : undefined, // any other problem keeps Zod's normal message
    },
  )
  .refine((patch) => Object.keys(patch).length > 0, { error: "Send at least one field to change" });

export type AccountPatch = z.infer<typeof accountPatchSchema>;

// The rule needs the account AFTER the change (the patch might change only
// the type, or only the balance), so the Route Handler checks the merged result.
export function breaksNegativeRule(account: { type: AccountType; balance: number }) {
  return !noNegativeBalance(account);
}

// ---------- The forms (same rules, plus typing "12,50" with a comma) ----------

// Add account
export const accountFormSchema = z
  .object({ name: nameSchema, type: typeSchema, currency: currencySchema, balance: formNumber(balanceSchema) })
  .refine(noNegativeBalance, { ...noNegativeBalanceError, ...onlyNeeds("type", "balance") });

// Edit account (the currency can't change)
export const accountEditFormSchema = z
  .object({ name: nameSchema, type: typeSchema, balance: formNumber(balanceSchema) })
  .refine(noNegativeBalance, { ...noNegativeBalanceError, ...onlyNeeds("type", "balance") });

// The "Update balances" panel: one row per account, with its type for the negative rule
export const balancesFormSchema = z.object({
  accounts: z.array(
    z
      .object({ id: z.string(), type: typeSchema, balance: formNumber(balanceSchema) })
      .refine(noNegativeBalance, { ...noNegativeBalanceError, ...onlyNeeds("type", "balance") }),
  ),
});

// ---------- What the API sends back ----------
// (The balance history isn't stored in the account: it's in the snapshots.)
export type Account = {
  id: string;
  slug: string; // the readable id used in the URL: /accounts/main-bank
  name: string;
  type: AccountType;
  currency: Currency;
  balance: number;
  updatedAt: string; // the last day you confirmed the balance
};
