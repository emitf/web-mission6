// The big total of all my accounts, in the display currency (M4's TotalBalance).
import { CURRENCY_INFO } from "@/lib/constants";
import { formatShortDate } from "@/lib/dates";
import { formatMoney, splitMoney } from "@/lib/money";
import type { MoneySummary } from "@/lib/server/summary";
import { card } from "./styles";

export default function TotalCard({ summary }: { summary: MoneySummary }) {
  const { total, net, owedToMe, iOwe, rate, rateMissing, displayCurrency } = summary;

  return (
    <section className={card} aria-labelledby="total-title">
      <h2 id="total-title" className="text-sm font-medium text-ink-600 dark:text-ink-300">
        Total balance
      </h2>

      {/* The rate service is down: say so instead of showing a wrong total */}
      {total === null ? (
        <p role="alert" className="mt-3 text-ink-700 dark:text-ink-200">
          Can’t convert {CURRENCY_INFO[displayCurrency === "EUR" ? "USD" : "EUR"].name} right now,
          so the total isn’t available. Your accounts below are still up to date.
        </p>
      ) : (
        <TotalAmount cents={total} summary={summary} />
      )}

      {/* What I'd have if every IOU were settled today */}
      {net !== null && (owedToMe !== 0 || iOwe !== 0) && (
        <p className="mt-3 text-sm text-ink-600 tabular-nums dark:text-ink-300">
          Net with IOUs:{" "}
          <strong className="text-ink-950 dark:text-white">{formatMoney(net, displayCurrency)}</strong>
        </p>
      )}

      {rate && (
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
          1 {CURRENCY_INFO[rate.foreign].symbol} ={" "}
          {rate.value.toLocaleString("es-ES", { maximumFractionDigits: 4 })}{" "}
          {CURRENCY_INFO[displayCurrency].symbol} · ECB rate from {formatShortDate(rate.date)}
        </p>
      )}
      {rateMissing && total !== null && (
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Exchange rate not available.</p>
      )}
    </section>
  );
}

function TotalAmount({ cents, summary }: { cents: number; summary: MoneySummary }) {
  const { whole, decimals, symbol } = splitMoney(cents, summary.displayCurrency);
  return (
    <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink-950 tabular-nums md:text-6xl dark:text-white">
      {whole}
      {/* the cents in grey, like M4 */}
      <span className="text-ink-400 dark:text-ink-500">{decimals}</span>
      {symbol}
    </p>
  );
}
