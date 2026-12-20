// One account's balance over time, taken from the snapshots (oldest first).
// Only the days the account appears in: before it existed it isn't in them.
import type { Snapshot } from "@/lib/schemas/snapshot";

export function accountHistory(snapshots: Snapshot[], accountId: string): { date: string; balance: number }[] {
  return snapshots.flatMap((snapshot) => {
    const entry = snapshot.accounts.find((account) => account.accountId === accountId);
    return entry ? [{ date: snapshot.date, balance: entry.balance }] : [];
  });
}
