// "/accounts/[slug]": one account, e.g. /accounts/main-bank.
//
// [slug] is a dynamic segment: this one file is the page for EVERY account.
// Next.js gives it the part of the URL in `params`, which in Next 15+ is a
// Promise, so the page is async and does `await params`.
// If there's no account with that slug, notFound() shows ./not-found.tsx
// with a real 404 status.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import HistoryChart from "@/components/app/HistoryChart";
import PageHeader from "@/components/app/PageHeader";
import { EditAccountButton } from "@/components/forms/AccountButtons";
import { card, sectionTitle } from "@/components/app/styles";
import Icon from "@/components/ui/Icon";
import { ACCOUNT_TYPE_LABELS, STALE_AFTER_DAYS } from "@/lib/constants";
import { daysAgoText, daysBetween, formatShortDate, today } from "@/lib/dates";
import { formatMoney, toCents } from "@/lib/money";
import { accountHistory } from "@/lib/history";
import { fetchAccount, fetchSnapshots } from "@/lib/server/api-client";

export const dynamic = "force-dynamic";

// The browser tab says the account's name: "Main bank · Clear Count"
export async function generateMetadata({ params }: PageProps<"/accounts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const account = await fetchAccount(slug);
  return { title: account?.name ?? "Account not found" };
}

export default async function AccountPage({ params }: PageProps<"/accounts/[slug]">) {
  const { slug } = await params;
  const account = await fetchAccount(slug);
  if (!account) notFound(); // stops here: nothing below runs

  const history = accountHistory(await fetchSnapshots(), account.id);
  const daysSinceUpdate = daysBetween(account.updatedAt, today());

  // Newest first, each with the change since the record before it
  const rows = history
    .map((point, index) => ({
      ...point,
      change: index === 0 ? null : toCents(point.balance) - toCents(history[index - 1].balance),
    }))
    .reverse();

  return (
    <div className="space-y-6">
      <Link
        href="/accounts"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
      >
        <Icon name="arrowLeft" className="size-4" />
        All accounts
      </Link>

      <PageHeader
        eyebrow={`${ACCOUNT_TYPE_LABELS[account.type]} · ${account.currency}`}
        title={account.name}
        action={
          <EditAccountButton
            account={{
              slug: account.slug,
              name: account.name,
              type: account.type,
              currency: account.currency,
              balance: account.balance,
            }}
          />
        }
      />

      <section className={card} aria-labelledby="balance-title">
        <h2 id="balance-title" className="text-sm font-medium text-ink-600 dark:text-ink-300">
          Current balance
        </h2>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink-950 tabular-nums dark:text-white">
          {formatMoney(toCents(account.balance), account.currency)}
        </p>
        <p
          className={`mt-2 text-sm ${daysSinceUpdate > STALE_AFTER_DAYS ? "font-medium text-loss-700 dark:text-loss-400" : "text-ink-600 dark:text-ink-300"}`}
        >
          Last checked {daysAgoText(daysSinceUpdate)}
          {daysSinceUpdate > STALE_AFTER_DAYS && ": it’s probably out of date"}
        </p>
      </section>

      <section className={card} aria-labelledby="history-title">
        <h2 id="history-title" className={sectionTitle}>
          History
        </h2>
        {rows.length === 0 ? (
          <p className="mt-2 text-ink-600 dark:text-ink-300">No history yet.</p>
        ) : (
          <>
            {/* The same chart as the dashboard, with this account's balance, in its own currency */}
            <HistoryChart
              points={history.map((point) => ({ date: point.date, cents: toCents(point.balance) }))}
              currency={account.currency}
              label={account.name}
            />
            <table className="mt-3 w-full text-left tabular-nums">
              <thead className="text-sm text-ink-500 dark:text-ink-400">
                <tr>
                  <th scope="col" className="py-2 font-medium">Date</th>
                  <th scope="col" className="py-2 text-right font-medium">Balance</th>
                  <th scope="col" className="py-2 text-right font-medium">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {rows.map((row) => (
                  <tr key={row.date}>
                    <td className="py-2.5 text-ink-700 dark:text-ink-200">{formatShortDate(row.date)}</td>
                    <td className="py-2.5 text-right font-semibold text-ink-950 dark:text-white">
                      {formatMoney(toCents(row.balance), account.currency)}
                    </td>
                    <td
                      className={`py-2.5 text-right text-sm ${
                        row.change === null || row.change === 0
                          ? "text-ink-500 dark:text-ink-400"
                          : row.change > 0
                            ? "text-gain-700 dark:text-gain-400"
                            : "text-loss-700 dark:text-loss-400"
                      }`}
                    >
                      {row.change === null ? "—" : formatMoney(row.change, account.currency, { sign: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
