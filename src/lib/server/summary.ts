// Everything the dashboard needs to know about my money, in the display currency:
// the total in my accounts, what people owe me, what I owe, and the net result.
//
// This is M4's useMoneySummary hook, moved to the server. In M4 the browser
// asked for the accounts, the IOUs and the rate (three requests) and added
// them up. Now the server does it before sending the page, so the HTML
// already arrives with the numbers in it. It still asks my own API for the
// accounts and the IOUs (see api-client.ts for why).
import "server-only";
import { daysBetween, today } from "@/lib/dates";
import { STALE_AFTER_DAYS } from "@/lib/constants";
import { otherCurrency, sumCents, toCents, toDisplayCents } from "@/lib/money";
import type { Account } from "@/lib/schemas/account";
import type { Currency } from "@/lib/schemas/common";
import type { IouDirection } from "@/lib/schemas/iou";
import { getUsdToEur } from "./rates";
import { fetchAccounts, fetchIous } from "./api-client";

export type AccountWithTotals = Account & {
  cents: number; // the balance in its own currency
  displayCents: number | null; // converted to the display currency (null = no rate)
  daysSinceUpdate: number;
  stale: boolean; // not checked for more than STALE_AFTER_DAYS
};

export async function getMoneySummary(displayCurrency: Currency) {
  const [accounts, ious] = await Promise.all([fetchAccounts(), fetchIous()]);
  const openIous = ious.filter((iou) => !iou.settled);
  const settledIous = ious.filter((iou) => iou.settled);

  // Only ask for a rate if some money is in the other currency (like M4)
  const foreign = otherCurrency(displayCurrency);
  const rateNeeded =
    accounts.some((account) => account.currency === foreign) ||
    openIous.some((iou) => iou.currency === foreign);
  const usdToEur = rateNeeded ? await getUsdToEur() : null;

  // How much 1 unit of the foreign currency is worth in the display currency
  const rate = usdToEur ? (displayCurrency === "EUR" ? usdToEur.rate : 1 / usdToEur.rate) : null;
  const convert = (amount: number, currency: Currency) =>
    toDisplayCents(toCents(amount), currency, displayCurrency, rate);

  const now = today();
  const accountsWithTotals: AccountWithTotals[] = accounts.map((account) => {
    const daysSinceUpdate = daysBetween(account.updatedAt, now);
    return {
      ...account,
      cents: toCents(account.balance),
      displayCents: convert(account.balance, account.currency),
      daysSinceUpdate,
      stale: daysSinceUpdate > STALE_AFTER_DAYS,
    };
  });

  const iouTotal = (direction: IouDirection) =>
    sumCents(
      openIous
        .filter((iou) => iou.direction === direction)
        .map((iou) => convert(iou.amount, iou.currency)),
    );

  // null = couldn't be worked out (the rate service is down)
  const total = sumCents(accountsWithTotals.map((account) => account.displayCents));
  const owedToMe = iouTotal("owedToMe");
  const iOwe = iouTotal("iOwe");
  const net = total !== null && owedToMe !== null && iOwe !== null ? total + owedToMe - iOwe : null;

  return {
    displayCurrency,
    accounts: accountsWithTotals,
    openIous,
    settledIous,
    total,
    owedToMe,
    iOwe,
    net,
    // The rate used, to show "1 $ = 0,93 € · ECB rate from 18 Dec"
    rate: rate !== null && usdToEur ? { foreign, value: rate, date: usdToEur.date } : null,
    rateMissing: rateNeeded && rate === null,
  };
}

export type MoneySummary = Awaited<ReturnType<typeof getMoneySummary>>;
