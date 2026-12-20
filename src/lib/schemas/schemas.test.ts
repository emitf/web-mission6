// The Zod rules. The same schemas are used by the forms and by the API.
import { describe, expect, it } from "vitest";
import { today } from "@/lib/dates";
import { accountFormSchema, accountInputSchema, accountPatchSchema, breaksNegativeRule } from "./account";
import { iouInputSchema } from "./iou";

// The error messages of each field, like the forms show them
const errors = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join("."), issue.message]));

const account = { name: "Main bank", type: "bank", currency: "EUR", balance: 100 };

describe("only bank accounts can be negative", () => {
  it("a bank account can be overdrawn", () => {
    expect(accountInputSchema.safeParse({ ...account, balance: -20 }).success).toBe(true);
  });

  it.each(["savings", "cash"])("a %s account can't be below 0", (type) => {
    const result = accountInputSchema.safeParse({ ...account, type, balance: -0.01 });
    expect(errors(result)).toEqual({ balance: "Only bank accounts can be negative" });
  });

  it("exactly 0 is fine for cash (the edge)", () => {
    expect(accountInputSchema.safeParse({ ...account, type: "cash", balance: 0 }).success).toBe(true);
  });

  it("is checked on the account AFTER a change: a bank at -20 can't become savings", () => {
    expect(breaksNegativeRule({ type: "savings", balance: -20 })).toBe(true);
    expect(breaksNegativeRule({ type: "bank", balance: -20 })).toBe(false);
  });
});

describe("money amounts", () => {
  it("allow 2 decimals but not 3", () => {
    expect(accountInputSchema.safeParse({ ...account, balance: 10.25 }).success).toBe(true);
    expect(errors(accountInputSchema.safeParse({ ...account, balance: 10.255 }))).toHaveProperty("balance");
  });

  it("the form reads Spanish numbers: 1.607,65 is 1607.65", () => {
    const result = accountFormSchema.safeParse({ ...account, balance: "1.607,65" });
    expect(result.success && result.data.balance).toBe(1607.65);
  });

  it("the form accepts a comma for decimals", () => {
    const result = accountFormSchema.safeParse({ ...account, balance: "12,5" });
    expect(result.success && result.data.balance).toBe(12.5);
  });

  it("an empty form shows every problem at once, including the negative rule", () => {
    const result = accountFormSchema.safeParse({ name: "", type: "cash", currency: "EUR", balance: "-5" });
    expect(Object.keys(errors(result)).sort()).toEqual(["balance", "name"]);
  });
});

describe("editing an account", () => {
  it("can't change the currency (its history is in that currency)", () => {
    const result = accountPatchSchema.safeParse({ currency: "USD" });
    expect(result.success).toBe(false);
  });

  it("needs at least one field", () => {
    expect(accountPatchSchema.safeParse({}).success).toBe(false);
  });
});

describe("IOUs", () => {
  const iou = {
    person: "Lucía",
    direction: "owedToMe",
    amount: 25,
    currency: "EUR",
    dateLent: "2026-12-01",
    dueDate: "2026-12-15",
    note: "",
  };

  it("a valid IOU passes", () => {
    expect(iouInputSchema.safeParse(iou).success).toBe(true);
  });

  it("can't be due before the day it was lent", () => {
    const result = iouInputSchema.safeParse({ ...iou, dueDate: "2026-11-30" });
    expect(errors(result)).toHaveProperty("dueDate");
  });

  it("can be due the same day it was lent (the edge)", () => {
    expect(iouInputSchema.safeParse({ ...iou, dueDate: "2026-12-01" }).success).toBe(true);
  });

  it("the amount must be more than 0", () => {
    expect(errors(iouInputSchema.safeParse({ ...iou, amount: 0 }))).toHaveProperty("amount");
  });

  it("can't be lent in the future", () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toLocaleDateString("en-CA");
    expect(today() < tomorrow).toBe(true);
    const result = iouInputSchema.safeParse({ ...iou, dateLent: tomorrow, dueDate: tomorrow });
    expect(errors(result)).toHaveProperty("dateLent");
  });
});
