// "Show totals in € / $".
//
// In M4 this was React state (useState) in the browser. Here it's just two
// LINKS: /dashboard?currency=USD. The server reads the currency from the URL
// and sends the page already converted, so this needs no 'use client'.
// Bonus: the choice survives a reload and can be shared as a link.
import Link from "next/link";
import { CURRENCY_INFO } from "@/lib/constants";
import { CURRENCIES, type Currency } from "@/lib/schemas/common";

export default function CurrencySwitch({
  current,
  basePath,
  keep = {},
}: {
  current: Currency;
  basePath: string; // the page the links go to, e.g. "/dashboard"
  keep?: Record<string, string | undefined>; // other filters to keep, e.g. { month: "2026-12" }
}) {
  return (
    <nav
      aria-label="Show totals in"
      className="flex rounded-full bg-ink-100 p-1 text-sm font-semibold dark:bg-white/10"
    >
      {CURRENCIES.map((currency) => {
        const active = currency === current;
        return (
          <Link
            key={currency}
            href={`${basePath}?${new URLSearchParams({ ...cleanParams(keep), currency })}`}
            aria-current={active ? "true" : undefined}
            aria-label={`Show in ${CURRENCY_INFO[currency].name}`}
            scroll={false}
            className={
              active
                ? "rounded-full bg-white px-3 py-1 text-ink-950 shadow-soft dark:bg-brand-600 dark:text-white dark:shadow-glow"
                : "rounded-full px-3 py-1 text-ink-600 hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
            }
          >
            {CURRENCY_INFO[currency].symbol}
          </Link>
        );
      })}
    </nav>
  );
}

// Leaves out the filters that aren't set
function cleanParams(params: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => entry[1] !== undefined));
}
