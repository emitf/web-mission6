// The history logic, with no React: easy to test on its own.
import { monthOf } from "@/lib/dates";
import { toCents } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";
import type { Snapshot } from "@/lib/schemas/snapshot";

// One account's balance over time, taken from the snapshots (oldest first).
// Only the days the account appears in: before it existed it isn't in them.
export function accountHistory(snapshots: Snapshot[], accountId: string): { date: string; balance: number }[] {
  return snapshots.flatMap((snapshot) => {
    const entry = snapshot.accounts.find((account) => account.accountId === accountId);
    return entry ? [{ date: snapshot.date, balance: entry.balance }] : [];
  });
}

export type HistoryRecord = Snapshot & {
  cents: number | null; // the total in the chosen currency (null = no rate that day)
  change: number | null; // compared with the record before it
};

// Oldest first. The change is worked out on ALL records, so the first day of
// a month is still compared with the last day of the month before.
export function toRecords(snapshots: Snapshot[], currency: Currency): HistoryRecord[] {
  const withCents = snapshots.map((snapshot) => ({
    ...snapshot,
    cents: snapshot.totals[currency] === null ? null : toCents(snapshot.totals[currency]),
  }));
  return withCents.map((record, index) => {
    const previous = withCents[index - 1];
    const change =
      previous && previous.cents !== null && record.cents !== null ? record.cents - previous.cents : null;
    return { ...record, change };
  });
}

// The months that have records, newest first: ["2026-12", "2026-11"]
export function monthsWithRecords(records: HistoryRecord[]): string[] {
  return [...new Set(records.map((record) => monthOf(record.date)))].reverse();
}

