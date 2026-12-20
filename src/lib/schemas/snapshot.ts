// A "photo" of all my accounts on one day (at most one per day), like in M4.
// It keeps each account's balance AND the totals in both currencies, worked
// out with that day's exchange rate, so old records show what my money was
// worth THEN, not recalculated with today's rate.
//
// A total is null if it couldn't be worked out that day (no exchange rate).
//
// No Zod schema here: in M4 the browser had to check the snapshots json-server
// sent back. Now the server creates them itself, so there's nothing to check.
import type { Currency } from "./common";

export type SnapshotAccount = {
  accountId: string;
  name: string;
  currency: Currency;
  balance: number;
};

export type Snapshot = {
  id: string;
  date: string;
  accounts: SnapshotAccount[];
  totals: Record<Currency, number | null>;
};
