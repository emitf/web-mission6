// The example data the app starts with: the same accounts, IOUs and snapshots
// as M4's db.example.json (same balances, same totals).
// The only change: the dates are counted back from TODAY, so the demo never
// looks out of date. The last snapshot is from yesterday, one per week before it.
import "server-only";
import { addDays, today } from "@/lib/dates";
import type { Account } from "@/lib/schemas/account";
import type { Iou } from "@/lib/schemas/iou";
import type { Snapshot } from "@/lib/schemas/snapshot";

export type Db = { accounts: Account[]; ious: Iou[]; snapshots: Snapshot[] };

const ACCOUNT_NAMES = {
  "main-bank": "Main bank",
  savings: "Savings",
  "cash-eur": "Wallet (euros)",
  "cash-usd": "Wallet (dollars)",
};

// One M4 snapshot: the four balances and the totals that were worked out
// that day with that day's exchange rate.
function seedSnapshot(
  id: string,
  date: string,
  [mainBank, savings, cashEur, cashUsd]: number[],
  totals: Snapshot["totals"],
): Snapshot {
  return {
    id,
    date,
    accounts: [
      { accountId: "main-bank", name: ACCOUNT_NAMES["main-bank"], currency: "EUR", balance: mainBank },
      { accountId: "savings", name: ACCOUNT_NAMES.savings, currency: "EUR", balance: savings },
      { accountId: "cash-eur", name: ACCOUNT_NAMES["cash-eur"], currency: "EUR", balance: cashEur },
      { accountId: "cash-usd", name: ACCOUNT_NAMES["cash-usd"], currency: "USD", balance: cashUsd },
    ],
    totals,
  };
}

export function createSeed(): Db {
  const now = today();
  const daysAgo = (days: number) => addDays(now, -days);

  return {
    accounts: [
      { id: "main-bank", slug: "main-bank", name: ACCOUNT_NAMES["main-bank"], type: "bank", currency: "EUR", balance: 1057.65, updatedAt: daysAgo(1) },
      { id: "savings", slug: "savings", name: ACCOUNT_NAMES.savings, type: "savings", currency: "EUR", balance: 2400, updatedAt: daysAgo(9) },
      { id: "cash-eur", slug: "cash-eur", name: ACCOUNT_NAMES["cash-eur"], type: "cash", currency: "EUR", balance: 47.5, updatedAt: daysAgo(3) },
      { id: "cash-usd", slug: "cash-usd", name: ACCOUNT_NAMES["cash-usd"], type: "cash", currency: "USD", balance: 174.2, updatedAt: daysAgo(12) },
    ],
    ious: [
      {
        id: "iou-1",
        person: "Lucía",
        direction: "owedToMe",
        amount: 25,
        currency: "EUR",
        dateLent: daysAgo(18),
        dueDate: daysAgo(4), // overdue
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
        dateLent: daysAgo(12),
        dueDate: addDays(now, 9),
        note: "Taxi from the airport",
        settled: false,
        settledAt: null,
      },
    ],
    // Oldest first, like M4
    snapshots: [
      seedSnapshot("week-1", daysAgo(29), [912.4, 2250, 80, 0], { EUR: 3242.4, USD: 3545.54 }),
      seedSnapshot("week-2", daysAgo(22), [1104.1, 2250, 35.5, 0], { EUR: 3389.6, USD: 3706.51 }),
      seedSnapshot("week-3", daysAgo(15), [987.25, 2325, 60, 0], { EUR: 3372.25, USD: 3687.53 }),
      seedSnapshot("week-4", daysAgo(8), [1011.8, 2400, 22.3, 174.2], { EUR: 3593.41, USD: 3929.37 }),
      seedSnapshot("week-5", daysAgo(1), [1057.65, 2400, 47.5, 174.2], { EUR: 3664.46, USD: 4007.06 }),
    ],
  };
}
