// The list of accounts. Each row links to that account's page: /accounts/[slug].
import Link from "next/link";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { daysAgoText } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";
import type { AccountWithTotals } from "@/lib/server/summary";

export default function AccountList({
  accounts,
  displayCurrency,
}: {
  accounts: AccountWithTotals[];
  displayCurrency: Currency;
}) {
  if (accounts.length === 0) {
    return <p className="py-6 text-ink-600 dark:text-ink-300">You don’t have any accounts yet.</p>;
  }

  return (
    <ul className="divide-y divide-ink-100 dark:divide-ink-800">
      {accounts.map((account) => (
        <li key={account.id}>
          <Link
            href={`/accounts/${account.slug}`}
            className="-mx-3 flex items-center justify-between gap-4 rounded-tile px-3 py-3 hover:bg-ink-50 focus-visible:outline-2 focus-visible:outline-brand-600 dark:hover:bg-white/5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-tile bg-mist-100 font-display font-bold text-mist-700 dark:bg-mist-400/15 dark:text-mist-400"
              >
                {account.name[0]?.toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink-950 dark:text-white">{account.name}</p>
                <p className="text-sm text-ink-600 dark:text-ink-300">
                  {ACCOUNT_TYPE_LABELS[account.type]} · {account.currency} ·{" "}
                  <span className={account.stale ? "font-medium text-loss-700 dark:text-loss-400" : ""}>
                    updated {daysAgoText(account.daysSinceUpdate)}
                  </span>
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <p className="font-semibold text-ink-950 dark:text-white">
                {formatMoney(account.cents, account.currency)}
              </p>
              {/* In the other currency: also show it converted */}
              {account.currency !== displayCurrency && account.displayCents !== null && (
                <p className="text-sm text-ink-500 dark:text-ink-400">
                  ≈ {formatMoney(account.displayCents, displayCurrency)}
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
