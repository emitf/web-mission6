// "/accounts": every account, with the total of each type.
import type { Metadata } from "next";
import AccountList from "@/components/app/AccountList";
import CurrencySwitch from "@/components/app/CurrencySwitch";
import { AddAccountButton } from "@/components/forms/AccountButtons";
import PageHeader from "@/components/app/PageHeader";
import { card, sectionTitle } from "@/components/app/styles";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { parseCurrency } from "@/lib/currency-param";
import { formatMoney, sumCents } from "@/lib/money";
import { ACCOUNT_TYPES } from "@/lib/schemas/account";
import { getMoneySummary } from "@/lib/server/summary";

export const metadata: Metadata = { title: "Accounts" };

export const dynamic = "force-dynamic";

export default async function AccountsPage({ searchParams }: PageProps<"/accounts">) {
  const { currency } = await searchParams;
  const displayCurrency = parseCurrency(currency);
  const { accounts } = await getMoneySummary(displayCurrency);

  // One section per type that has accounts: Bank, Savings, Cash
  const groups = ACCOUNT_TYPES.map((type) => {
    const inGroup = accounts.filter((account) => account.type === type);
    return { type, accounts: inGroup, total: sumCents(inGroup.map((a) => a.displayCents)) };
  }).filter((group) => group.accounts.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Accounts"
        title="All your accounts"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <CurrencySwitch current={displayCurrency} basePath="/accounts" />
            <AddAccountButton variant="primary" />
          </div>
        }
      >
        Open one to see its balance over time.
      </PageHeader>

      {groups.length === 0 && (
        <p className="text-ink-600 dark:text-ink-300">You don’t have any accounts yet.</p>
      )}

      {groups.map((group) => (
        <section key={group.type} className={card} aria-labelledby={`group-${group.type}`}>
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <h2 id={`group-${group.type}`} className={sectionTitle}>
              {ACCOUNT_TYPE_LABELS[group.type]}
            </h2>
            {group.total !== null && (
              <p className="font-semibold text-ink-600 tabular-nums dark:text-ink-300">
                {formatMoney(group.total, displayCurrency)}
              </p>
            )}
          </div>
          <AccountList accounts={group.accounts} displayCurrency={displayCurrency} />
        </section>
      ))}
    </div>
  );
}
