// "/history": how my total changed over time, grouped by month, with a filter
// to see only one month (?month=2026-12). A Server Component: the server asks
// my API for the snapshots, groups them and sends the page ready.
import type { Metadata } from "next";
import CurrencySwitch from "@/components/app/CurrencySwitch";
import { HistoryByMonth } from "@/components/app/History";
import HistoryChart from "@/components/app/HistoryChart";
import MonthFilter from "@/components/app/MonthFilter";
import PageHeader from "@/components/app/PageHeader";
import { card } from "@/components/app/styles";
import { parseCurrency } from "@/lib/currency-param";
import { formatMonth, monthOf } from "@/lib/dates";
import { monthsWithRecords, toRecords } from "@/lib/history";
import { fetchSnapshots } from "@/lib/server/api-client";

export const metadata: Metadata = { title: "History" };

export const dynamic = "force-dynamic";

export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  const { currency, month } = await searchParams;
  const displayCurrency = parseCurrency(currency);

  const records = toRecords(await fetchSnapshots(), displayCurrency);
  const months = monthsWithRecords(records);

  // A month that isn't in the history (or a typo like ?month=abc) shows everything
  const selectedMonth = typeof month === "string" && months.includes(month) ? month : undefined;
  const shown = selectedMonth ? records.filter((record) => monthOf(record.date) === selectedMonth) : records;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="History"
        title={selectedMonth ? formatMonth(selectedMonth) : "Your total over time"}
        action={<CurrencySwitch current={displayCurrency} basePath="/history" keep={{ month: selectedMonth }} />}
      >
        One record a day, saved each time you update a balance. Open a day to see every account.
      </PageHeader>

      {records.length === 0 ? (
        <p className="text-ink-600 dark:text-ink-300">No history yet. It starts the next time you update a balance.</p>
      ) : (
        <>
          <MonthFilter months={months} current={selectedMonth} currency={displayCurrency} />
          <section className={card} aria-label="Chart">
            <HistoryChart points={shown} currency={displayCurrency} />
          </section>
          <HistoryByMonth records={shown} currency={displayCurrency} />
        </>
      )}
    </div>
  );
}
