// How my total changed over time (M4's History).
//
// Each record shows the total saved THAT day with THAT day's exchange rate
// (snapshot.totals), not recalculated with today's rate.
// Server Components; only the delete button on each row is a client component.
// Opening a record uses <details>, so it needs no JavaScript.
import Link from "next/link";
import { formatMonth, formatShortDate, monthOf } from "@/lib/dates";
import { formatMoney, toCents } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";
import type { Snapshot } from "@/lib/schemas/snapshot";
import DeleteSnapshotButton from "@/components/forms/DeleteSnapshotButton";
import HistoryChart from "./HistoryChart";
import { card, sectionTitle } from "./styles";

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

// The dashboard's card: just the chart and a link to the History page
// (same idea as the accounts card and its "See all")
export function HistoryPreview({ snapshots, currency }: { snapshots: Snapshot[]; currency: Currency }) {
  const records = toRecords(snapshots, currency);
  return (
    <section className={card} aria-labelledby="history-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="history-title" className={sectionTitle}>
          History
        </h2>
        <Link
          href={`/history?currency=${currency}`}
          className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          See all
        </Link>
      </div>
      {records.length === 0 ? (
        <p className="py-4 text-ink-600 dark:text-ink-300">No history yet. It starts the next time you update a balance.</p>
      ) : (
        <HistoryChart points={records} currency={currency} />
      )}
    </section>
  );
}

// The History page's list: one card per month, newest first, each with how
// much the total changed that month
export function HistoryByMonth({ records, currency }: { records: HistoryRecord[]; currency: Currency }) {
  const months = monthsWithRecords(records);
  return (
    <>
      {months.map((month) => {
        const monthRecords = records.filter((record) => monthOf(record.date) === month);
        // The month's change = the sum of its daily changes
        const changes = monthRecords.map((record) => record.change);
        const monthChange = changes.some((change) => change !== null)
          ? changes.reduce<number>((sum, change) => sum + (change ?? 0), 0)
          : null;
        const id = `month-${month}`;
        return (
          <section key={month} className={card} aria-labelledby={id}>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id={id} className={sectionTitle}>
                {formatMonth(month)}
              </h2>
              {monthChange !== null && monthChange !== 0 && (
                <p
                  className={`font-semibold tabular-nums ${monthChange > 0 ? "text-gain-700 dark:text-gain-400" : "text-loss-700 dark:text-loss-400"}`}
                >
                  {formatMoney(monthChange, currency, { sign: true })} this month
                </p>
              )}
            </div>
            <HistoryRows records={[...monthRecords].reverse()} currency={currency} />
          </section>
        );
      })}
    </>
  );
}

function HistoryRows({ records, currency }: { records: HistoryRecord[]; currency: Currency }) {
  return (
    <ul className="mt-2 divide-y divide-ink-100 dark:divide-ink-800">
      {records.map((record) => {
        const dateText = formatShortDate(record.date);
        return (
          <li key={record.id} className="flex items-start gap-2 py-1">
            <details className="min-w-0 flex-1">
              <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-tile px-2 py-2 hover:bg-ink-50 dark:hover:bg-white/5">
                <span className="font-semibold text-ink-950 dark:text-white">{dateText}</span>
                <span className="text-right tabular-nums">
                  <span className="font-semibold text-ink-950 dark:text-white">
                    {record.cents === null ? "—" : formatMoney(record.cents, currency)}
                  </span>
                  {record.change !== null && record.change !== 0 && (
                    <span
                      className={`ml-3 text-sm ${record.change > 0 ? "text-gain-700 dark:text-gain-400" : "text-loss-700 dark:text-loss-400"}`}
                    >
                      {formatMoney(record.change, currency, { sign: true })}
                    </span>
                  )}
                </span>
              </summary>
              {/* What each account had that day */}
              <ul className="mb-2 space-y-1 px-2 text-sm text-ink-600 dark:text-ink-300">
                {record.accounts.map((account) => (
                  <li key={account.accountId} className="flex justify-between gap-4">
                    <span>{account.name}</span>
                    <span className="tabular-nums">{formatMoney(toCents(account.balance), account.currency)}</span>
                  </li>
                ))}
              </ul>
            </details>
            <div className="pt-1">
              <DeleteSnapshotButton id={record.id} dateText={dateText} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
