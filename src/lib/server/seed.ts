// The example data the app starts with (the same accounts and IOUs as M4).
// Dates are worked out from TODAY, so the demo never looks out of date:
// six weekly points of history, the last one this week.
import "server-only";
import { addDays, today } from "@/lib/dates";
import type { Account, AccountType } from "@/lib/schemas/account";
import type { Currency } from "@/lib/schemas/common";
import type { Iou } from "@/lib/schemas/iou";

export type Db = { accounts: Account[]; ious: Iou[] };

// Builds an account from its weekly balances, oldest first.
// The last balance is the current one; `lastUpdated` is how many days ago it was confirmed.
function seedAccount(
  id: string,
  name: string,
  type: AccountType,
  currency: Currency,
  weeklyBalances: number[],
  lastUpdated: number,
): Account {
  const now = today();
  const weeks = weeklyBalances.length;
  const history = weeklyBalances.map((balance, index) => ({
    date: addDays(now, -lastUpdated - 7 * (weeks - 1 - index)),
    balance,
  }));
  const last = history[history.length - 1];
  return { id, slug: id, name, type, currency, balance: last.balance, updatedAt: last.date, history };
}

export function createSeed(): Db {
  const now = today();
  return {
    accounts: [
      seedAccount("main-bank", "Main bank", "bank", "EUR", [912.4, 1104.1, 987.25, 1011.8, 1043.9, 1057.65], 1),
      seedAccount("savings", "Savings", "savings", "EUR", [2250, 2250, 2325, 2400, 2400, 2400], 3),
      seedAccount("wallet-eur", "Wallet (euros)", "cash", "EUR", [80, 35.5, 60, 22.3, 61, 47.5], 2),
      // The dollar wallet was opened later: only three points of history
      seedAccount("wallet-usd", "Wallet (dollars)", "cash", "USD", [0, 174.2, 174.2], 16),
    ],
    ious: [
      {
        id: "iou-1",
        person: "Lucía",
        direction: "owedToMe",
        amount: 25,
        currency: "EUR",
        dateLent: addDays(now, -18),
        dueDate: addDays(now, -4), // overdue
        note: "Concert ticket",
        settled: false,
        settledAt: null,
      },
      {
        id: "iou-2",
        person: "Marco",
        direction: "iOwe",
        amount: 15,
        currency: "USD",
        dateLent: addDays(now, -12),
        dueDate: addDays(now, 9),
        note: "Taxi from the airport",
        settled: false,
        settledAt: null,
      },
      {
        id: "iou-3",
        person: "Lucía",
        direction: "owedToMe",
        amount: 12.5,
        currency: "EUR",
        dateLent: addDays(now, -30),
        dueDate: addDays(now, -16),
        note: "Pizza night",
        settled: true,
        settledAt: addDays(now, -20),
      },
    ],
  };
}
