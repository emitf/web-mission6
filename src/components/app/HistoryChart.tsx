// A small line chart drawn with plain SVG, no chart library (from M4).
// A Server Component: the server works out the line and sends it as HTML,
// so the browser doesn't download any chart code.
// For screen readers it's one image with a sentence describing it; the same
// numbers are in the list below it as normal text.
import { formatShortDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";

export type ChartPoint = { date: string; cents: number | null };

const WIDTH = 600;
const HEIGHT = 160;
const PADDING = 10;

export default function HistoryChart({
  points: allPoints,
  currency,
  label = "Your total",
}: {
  points: ChartPoint[]; // oldest first
  currency: Currency;
  label?: string; // "Your total" or the account's name, for the description
}) {
  // A day whose total couldn't be worked out (no exchange rate) is skipped
  const points = allPoints.filter((point): point is { date: string; cents: number } => point.cents !== null);
  if (points.length < 2) {
    return (
      <p className="py-4 text-sm text-ink-600 dark:text-ink-300">
        The chart starts once there are two days of history. Update your balances another day to see the line.
      </p>
    );
  }

  const values = points.map((point) => point.cents);
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  // A flat line: give it some room so it sits in the middle
  const max = highest === lowest ? highest + 100 : highest;
  const min = highest === lowest ? lowest - 100 : lowest;

  const x = (index: number) => PADDING + (index * (WIDTH - 2 * PADDING)) / (points.length - 1);
  const y = (cents: number) => PADDING + ((max - cents) * (HEIGHT - 2 * PADDING)) / (max - min);

  const line = points.map((point, index) => `${x(index)},${y(point.cents)}`).join(" ");
  const area = `${x(0)},${HEIGHT} ${line} ${x(points.length - 1)},${HEIGHT}`;

  const first = points[0];
  const last = points[points.length - 1];
  const description = `${label} went from ${formatMoney(first.cents, currency)} on ${formatShortDate(first.date)} to ${formatMoney(last.cents, currency)} on ${formatShortDate(last.date)}, over ${points.length} records.`;

  return (
    <figure className="mt-3">
      <div className="flex gap-3">
        {/* The highest and lowest value, next to the line */}
        <div
          aria-hidden="true"
          className="flex flex-col justify-between py-1 text-right text-xs text-ink-500 tabular-nums dark:text-ink-400"
        >
          <span>{formatMoney(highest, currency)}</span>
          <span>{formatMoney(lowest, currency)}</span>
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={description}
          className="h-40 min-w-0 flex-1"
        >
          <polygon points={area} className="fill-brand-100/70 dark:fill-brand-500/20" />
          <polyline
            points={line}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-brand-600 dark:stroke-brand-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <figcaption aria-hidden="true" className="mt-1 flex justify-between pl-20 text-xs text-ink-500 dark:text-ink-400">
        <span>{formatShortDate(first.date)}</span>
        <span>{formatShortDate(last.date)}</span>
      </figcaption>
    </figure>
  );
}
