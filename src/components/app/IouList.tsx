// The IOUs on the dashboard (M4's IouList): open ones first, sorted by due
// date, and the paid ones folded away underneath.
//
// This list is a Server Component: it's just HTML made from the data. Only
// the buttons on each row (IouActions) are client components.
// "Show paid" uses the browser's own <details>, so it opens and closes with
// no JavaScript at all (M4 needed useState for it).
import { daysBetween, formatShortDate, today } from "@/lib/dates";
import { formatMoney, toCents } from "@/lib/money";
import type { Iou } from "@/lib/schemas/iou";
import { AddIouButton, IouActions } from "@/components/forms/IouButtons";
import { card, sectionTitle } from "./styles";

export default function IouList({ open, settled }: { open: Iou[]; settled: Iou[] }) {
  const byDueDate = [...open].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const byPaidDate = [...settled].sort((a, b) => (b.settledAt ?? "").localeCompare(a.settledAt ?? ""));

  return (
    <section className={card} aria-labelledby="ious-title">
      <div className="mb-2 flex items-center justify-between gap-4">
        <h2 id="ious-title" className={sectionTitle}>
          IOUs
        </h2>
        <AddIouButton />
      </div>

      {byDueDate.length === 0 ? (
        <p className="py-4 text-ink-600 dark:text-ink-300">Nobody owes anybody anything. Nice.</p>
      ) : (
        <ul className="divide-y divide-ink-100 dark:divide-ink-800">
          {byDueDate.map((iou) => (
            <IouRow key={iou.id} iou={iou} />
          ))}
        </ul>
      )}

      {byPaidDate.length > 0 && (
        <details className="mt-3 group">
          <summary className="cursor-pointer text-sm font-semibold text-brand-700 dark:text-brand-300">
            <span className="group-open:hidden">Show paid ({byPaidDate.length})</span>
            <span className="hidden group-open:inline">Hide paid</span>
          </summary>
          <ul className="mt-2 divide-y divide-ink-100 opacity-75 dark:divide-ink-800">
            {byPaidDate.map((iou) => (
              <IouRow key={iou.id} iou={iou} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function IouRow({ iou }: { iou: Iou }) {
  const owedToMe = iou.direction === "owedToMe";
  const cents = toCents(iou.amount);
  const daysLate = daysBetween(iou.dueDate, today());
  const overdue = !iou.settled && daysLate > 0;

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
      <div className="min-w-0">
        <p className="font-semibold text-ink-950 dark:text-white">{iou.person}</p>
        <p className="text-sm text-ink-600 dark:text-ink-300">
          {owedToMe ? "Owes me" : "I owe"}
          {iou.note ? ` · ${iou.note}` : ""}
          {iou.settled ? (
            ` · paid ${iou.settledAt ? formatShortDate(iou.settledAt) : ""}`
          ) : overdue ? (
            <span className="font-medium text-loss-700 dark:text-loss-400">
              {" "}
              · overdue {daysLate} {daysLate === 1 ? "day" : "days"}
            </span>
          ) : (
            ` · due ${formatShortDate(iou.dueDate)}`
          )}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <p
          className={`font-semibold tabular-nums ${
            iou.settled ? "text-ink-500" : owedToMe ? "text-gain-700 dark:text-gain-400" : "text-loss-700 dark:text-loss-400"
          }`}
        >
          {formatMoney(owedToMe ? cents : -cents, iou.currency, { sign: true })}
        </p>
        <IouActions iou={iou} />
      </div>
    </li>
  );
}
