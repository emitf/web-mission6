// Two tiles: money people owe me and money I owe (M4's SummaryTiles).
import { formatMoney } from "@/lib/money";
import type { MoneySummary } from "@/lib/server/summary";

export default function IouTiles({ summary }: { summary: MoneySummary }) {
  const { openIous, owedToMe, iOwe, displayCurrency } = summary;
  const count = (direction: "owedToMe" | "iOwe") =>
    openIous.filter((iou) => iou.direction === direction).length;

  return (
    <div className="grid grid-cols-2 gap-3">
      <Tile title="Owed to me" cents={owedToMe} count={count("owedToMe")} tone="gain" currency={displayCurrency} />
      <Tile title="I owe" cents={iOwe} count={count("iOwe")} tone="loss" currency={displayCurrency} />
    </div>
  );
}

const tones = {
  gain: "bg-gain-50 text-gain-700 dark:bg-gain-400/15 dark:text-gain-100",
  loss: "bg-loss-50 text-loss-700 dark:bg-loss-400/15 dark:text-loss-100",
};

function Tile({
  title,
  cents,
  count,
  tone,
  currency,
}: {
  title: string;
  cents: number | null;
  count: number;
  tone: keyof typeof tones;
  currency: MoneySummary["displayCurrency"];
}) {
  return (
    <section className={`rounded-tile p-4 ${tones[tone]}`}>
      <h2 className="text-sm font-medium">{title}</h2>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">
        {cents === null ? "—" : formatMoney(cents, currency)}
      </p>
      <p className="mt-1 text-xs opacity-80">
        {count === 0 ? "Nothing open" : `${count} open ${count === 1 ? "IOU" : "IOUs"}`}
      </p>
    </section>
  );
}
