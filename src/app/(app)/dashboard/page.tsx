// "/dashboard": the main screen of the app.
//
// A Server Component: it reads the data on the server (no useEffect, no
// loading spinner in the browser) and sends HTML that already has the numbers.
// It reads the store directly instead of calling my own /api: it's already on
// the server, so an HTTP request to itself would only add a detour.
import type { Metadata } from "next";
import Link from "next/link";
import AccountList from "@/components/app/AccountList";
import CurrencySwitch from "@/components/app/CurrencySwitch";
import { HistoryPreview } from "@/components/app/History";
import IouList from "@/components/app/IouList";
import IouTiles from "@/components/app/IouTiles";
import { AddAccountButton, UpdateBalancesButton } from "@/components/forms/AccountButtons";
import PageHeader from "@/components/app/PageHeader";
import TotalCard from "@/components/app/TotalCard";
import { card, sectionTitle } from "@/components/app/styles";
import { parseCurrency } from "@/lib/currency-param";
import { fetchSnapshots } from "@/lib/server/api-client";
import { getMoneySummary } from "@/lib/server/summary";

export const metadata: Metadata = { title: "Dashboard" };

// The data changes whenever I update a balance, so this page is made on every
// request, never once at build time.
export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { currency } = await searchParams;
  const displayCurrency = parseCurrency(currency);
  // Both at the same time, not one after the other
  const [summary, snapshots] = await Promise.all([getMoneySummary(displayCurrency), fetchSnapshots()]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard"
        title="Your money, all in one place"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <CurrencySwitch current={displayCurrency} basePath="/dashboard" />
            {/* The main action of a balance-first app: copy today's numbers in.
                Only plain data goes to this client component. */}
            <UpdateBalancesButton
              accounts={summary.accounts.map(({ id, slug, name, type, currency, balance }) => ({
                id,
                slug,
                name,
                type,
                currency,
                balance,
              }))}
            />
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <TotalCard summary={summary} />
        <IouTiles summary={summary} />
      </div>

      <section className={card} aria-labelledby="accounts-title">
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 id="accounts-title" className={sectionTitle}>
            Your accounts
          </h2>
          <div className="flex items-center gap-4">
            <Link
              href={`/accounts?currency=${displayCurrency}`}
              className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              See all
            </Link>
            <AddAccountButton />
          </div>
        </div>
        <AccountList accounts={summary.accounts} displayCurrency={displayCurrency} />
      </section>

      <IouList open={summary.openIous} settled={summary.settledIous} />

      <HistoryPreview snapshots={snapshots} currency={displayCurrency} />
    </div>
  );
}
