// The Friends page data: my IOUs grouped by person, and for each person what
// we owe each other in total (only open IOUs), in the display currency.
import "server-only";
import { toCents } from "@/lib/money";
import type { Currency } from "@/lib/schemas/common";
import type { Iou } from "@/lib/schemas/iou";
import { getMoneySummary } from "./summary";

export type Friend = {
  name: string;
  open: Iou[];
  settled: Iou[];
  net: number | null; // > 0 they owe me, < 0 I owe them, null = no exchange rate
};

export async function getFriends(displayCurrency: Currency): Promise<Friend[]> {
  // Same rate and same IOUs as the dashboard
  const { openIous, settledIous, rate } = await getMoneySummary(displayCurrency);

  const convert = (iou: Iou) => {
    const cents = toCents(iou.amount);
    if (iou.currency === displayCurrency) return cents;
    return rate ? Math.round(cents * rate.value) : null;
  };

  // "Lucía" and " lucía " are the same person (same rule as account names)
  const groups = new Map<string, Friend>();
  for (const iou of [...openIous, ...settledIous]) {
    const key = iou.person.trim().toLowerCase();
    const friend = groups.get(key) ?? { name: iou.person.trim(), open: [], settled: [], net: 0 };
    if (iou.settled) {
      friend.settled.push(iou);
    } else {
      friend.open.push(iou);
      const cents = convert(iou);
      friend.net =
        friend.net === null || cents === null
          ? null
          : friend.net + (iou.direction === "owedToMe" ? cents : -cents);
    }
    groups.set(key, friend);
  }

  // People with something still open first, then alphabetical
  return [...groups.values()].sort(
    (a, b) => Number(b.open.length > 0) - Number(a.open.length > 0) || a.name.localeCompare(b.name, "es"),
  );
}
