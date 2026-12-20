// "/friends": my IOUs grouped by person, with what we owe each other in total.
// A Server Component, like the other app pages: the grouping and the totals
// are worked out on the server. Only the buttons on each IOU are client.
import type { Metadata } from "next";
import CurrencySwitch from "@/components/app/CurrencySwitch";
import { IouRow } from "@/components/app/IouList";
import PageHeader from "@/components/app/PageHeader";
import { card, sectionTitle } from "@/components/app/styles";
import { AddIouButton } from "@/components/forms/IouButtons";
import { parseCurrency } from "@/lib/currency-param";
import { formatMoney } from "@/lib/money";
import { getFriends, type Friend } from "@/lib/server/friends";

export const metadata: Metadata = { title: "Friends" };

export const dynamic = "force-dynamic";

export default async function FriendsPage({ searchParams }: PageProps<"/friends">) {
  const { currency } = await searchParams;
  const displayCurrency = parseCurrency(currency);
  const friends = await getFriends(displayCurrency);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Friends"
        title="Who owes who"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <CurrencySwitch current={displayCurrency} basePath="/friends" />
            <AddIouButton />
          </div>
        }
      >
        Everything you and your friends owe each other, person by person.
      </PageHeader>

      {friends.length === 0 && (
        <p className="text-ink-600 dark:text-ink-300">No IOUs yet. Add one when someone owes you money.</p>
      )}

      {friends.map((friend) => (
        <FriendCard key={friend.name} friend={friend} currency={displayCurrency} />
      ))}
    </div>
  );
}

function FriendCard({ friend, currency }: { friend: Friend; currency: "EUR" | "USD" }) {
  const id = `friend-${friend.name.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section className={card} aria-labelledby={id}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-4">
        <h2 id={id} className={sectionTitle}>
          {friend.name}
        </h2>
        <NetText net={friend.net} hasOpen={friend.open.length > 0} currency={currency} />
      </div>

      {friend.open.length > 0 && (
        <ul className="divide-y divide-ink-100 dark:divide-ink-800">
          {friend.open.map((iou) => (
            <IouRow key={iou.id} iou={iou} showPerson={false} />
          ))}
        </ul>
      )}

      {friend.settled.length > 0 && (
        <details className="group mt-2">
          <summary className="cursor-pointer text-sm font-semibold text-brand-700 dark:text-brand-300">
            <span className="group-open:hidden">Show paid ({friend.settled.length})</span>
            <span className="hidden group-open:inline">Hide paid</span>
          </summary>
          <ul className="mt-2 divide-y divide-ink-100 opacity-75 dark:divide-ink-800">
            {friend.settled.map((iou) => (
              <IouRow key={iou.id} iou={iou} showPerson={false} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

// "Owes you 25,00 €", "You owe 14,01 €" or "All settled"
function NetText({ net, hasOpen, currency }: { net: number | null; hasOpen: boolean; currency: "EUR" | "USD" }) {
  if (!hasOpen || net === 0) return <p className="text-sm font-medium text-ink-500 dark:text-ink-400">All settled</p>;
  if (net === null) return <p className="text-sm text-ink-500 dark:text-ink-400">Total not available (no exchange rate)</p>;
  return net > 0 ? (
    <p className="font-semibold text-gain-700 tabular-nums dark:text-gain-400">Owes you {formatMoney(net, currency)}</p>
  ) : (
    <p className="font-semibold text-loss-700 tabular-nums dark:text-loss-400">You owe {formatMoney(-net, currency)}</p>
  );
}
