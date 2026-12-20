// How my total changed over time (M4's History): the chart, then the list of
// records, newest first. Open a record to see each account's balance that day.
//
// Each record shows the total saved THAT day with THAT day's exchange rate
// (snapshot.totals), not recalculated with today's rate.
// A Server Component; only the delete button on each row is a client component.
// "Show all" and opening a record use <details>, so they need no JavaScript.
import { formatShortDate } from "@/lib/dates";
import { formatMoney, toCents } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";
import type { Snapshot } from "@/lib/schemas/snapshot";
import DeleteSnapshotButton from "@/components/forms/DeleteSnapshotButton";
import HistoryChart from "./HistoryChart";
import { card, sectionTitle } from "./styles";

// How many records the list shows before "Show all" (from M4)
const SHOWN_AT_FIRST = 8;

export default function History({ snapshots, currency }: { snapshots: Snapshot[]; currency: Currency }) {
  // The total of each record in the currency chosen with the € / $ switch,
  // in cents (null = it couldn't be worked out that day)
  const records = snapshots.map((snapshot) => ({
    ...snapshot,
    cents: snapshot.totals[currency] === null ? null : toCents(snapshot.totals[currency]),
  }));

  // Newest first for the list, each one compared with the record before it
  const newestFirst = records
    .map((record, index) => {
      const previous = records[index - 1];
      const change =
        previous && previous.cents !== null && record.cents !== null ? record.cents - previous.cents : null;
      return { ...record, change };
    })
    .reverse();

  const shown = newestFirst.slice(0, SHOWN_AT_FIRST);
  const hidden = newestFirst.slice(SHOWN_AT_FIRST);

  return (
    <section className={card} aria-labelledby="history-title">
      <h2 id="history-title" className={sectionTitle}>
        History
      </h2>

      {records.length === 0 ? (
        <p className="py-4 text-ink-600 dark:text-ink-300">
          No history yet. It starts the next time you update a balance.
        </p>
      ) : (
        <>
          <HistoryChart points={records} currency={currency} />
          <HistoryRows records={shown} currency={currency} />
          {hidden.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer pt-2 text-sm font-semibold text-brand-700 dark:text-brand-300">
                <span className="group-open:hidden">Show all ({newestFirst.length})</span>
                <span className="hidden group-open:inline">Show fewer</span>
              </summary>
              <HistoryRows records={hidden} currency={currency} />
            </details>
          )}
        </>
      )}
    </section>
  );
}

type Row = Snapshot & { cents: number | null; change: number | null };

function HistoryRows({ records, currency }: { records: Row[]; currency: Currency }) {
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
