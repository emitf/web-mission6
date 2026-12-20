// "All · Dec 2026 · Nov 2026": which month the History page shows.
// Like the currency switch, these are just links (?month=2026-12), so the
// server sends the filtered page and it needs no 'use client'.
import Link from "next/link";
import { formatShortMonth } from "@/lib/dates";
import type { Currency } from "@/lib/schemas/common";

export default function MonthFilter({
  months,
  current,
  currency,
}: {
  months: string[]; // newest first
  current: string | undefined; // undefined = all months
  currency: Currency;
}) {
  const options = [{ value: undefined, label: "All" }, ...months.map((month) => ({ value: month, label: formatShortMonth(month) }))];
  return (
    <nav aria-label="Show month" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === current;
        const params = new URLSearchParams({ currency, ...(option.value ? { month: option.value } : {}) });
        return (
          <Link
            key={option.label}
            href={`/history?${params}`}
            aria-current={active ? "true" : undefined}
            scroll={false}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-brand-600 text-white shadow-soft dark:shadow-glow"
                : "bg-ink-100 text-ink-600 hover:text-ink-950 dark:bg-white/10 dark:text-ink-300 dark:hover:text-white"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
