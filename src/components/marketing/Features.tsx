// Features as a "bento" grid: cards of different sizes.
//
// Layout: Grid, because it's two-dimensional (rows AND columns, with
// cards spanning more than one cell). Flexbox can't do that cleanly.
//   Mobile:        1 column, cards stacked
//   md (768px):    2 columns, the big card takes the full width
//   xl (1280px):   3 columns in two even rows: the big card (2 columns)
//                  next to one card, then three cards underneath
import Icon, { type IconName } from "@/components/ui/Icon";
import SectionHeading from "./SectionHeading";

// One card. `group` lets the inside react when the card is hovered
// (group-hover:), e.g. the icon tile glows.
type FeatureCardProps = {
  icon: IconName;
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode; // the little visual at the bottom of the card
};

function FeatureCard({ icon, title, text, className = "", children }: FeatureCardProps) {
  return (
    <article
      className={`group flex flex-col rounded-card border border-white/70 bg-white/60 p-6 shadow-soft backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-8 dark:border-white/10 dark:bg-white/5 dark:shadow-none dark:hover:border-brand-400/50 dark:hover:shadow-glow ${className}`}
    >
      <span className="flex size-11 items-center justify-center rounded-tile bg-linear-to-br from-brand-500 to-mist-600 text-white transition duration-300 group-hover:shadow-glow">
        <Icon name={icon} />
      </span>
      <h3 className="mt-5 text-xl font-bold text-ink-950 dark:text-white">{title}</h3>
      <p className="mt-2 text-ink-600 dark:text-ink-300">{text}</p>
      {/* The little visual at the bottom of each card */}
      <div className="mt-6 flex flex-1 flex-col justify-end">{children}</div>
    </article>
  );
}

// Visual for the big card: what the total is made of
const parts = [
  { name: "Everyday bank", amount: "€1,904.40", bar: "w-9/20 bg-brand-600 dark:bg-brand-400", dot: "bg-brand-600 dark:bg-brand-400" },
  { name: "Savings", amount: "€2,240.00", bar: "w-1/2 bg-mist-400", dot: "bg-mist-400" },
  { name: "Wallet ($80.00)", amount: "€74.10", bar: "w-1/20 bg-gain-600 dark:bg-gain-400", dot: "bg-gain-600 dark:bg-gain-400" },
];

function TotalBreakdown() {
  return (
    <div className="rounded-tile bg-ink-50/70 p-5 dark:bg-ink-950/60">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-ink-600 dark:text-ink-300">Total</p>
        <p className="font-display text-3xl font-bold tabular-nums">€4,218.50</p>
      </div>
      {/* Stacked bar: each account's share of the total */}
      <div className="mt-4 flex h-3 gap-1 overflow-hidden rounded-full">
        {parts.map((part) => (
          <span key={part.name} className={`rounded-full ${part.bar}`} />
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {parts.map((part) => (
          <li key={part.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${part.dot}`} aria-hidden="true" />
              {part.name}
            </span>
            <span className="font-medium tabular-nums">{part.amount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Visual for the history card: a small bar chart (weekly totals)
const weeks = ["h-8", "h-10", "h-9", "h-12", "h-14", "h-13", "h-16", "h-20"];

function HistoryBars() {
  return (
    <div className="flex h-20 items-end gap-2" aria-hidden="true">
      {weeks.map((height, index) => (
        <span
          key={index}
          className={`flex-1 rounded-t-md transition-colors ${height} ${
            index === weeks.length - 1
              ? "bg-brand-600 dark:bg-brand-400"
              : "bg-brand-100 group-hover:bg-brand-200 dark:bg-brand-900 dark:group-hover:bg-brand-800"
          }`}
        />
      ))}
    </div>
  );
}

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 bg-ink-50 bg-aurora px-5 py-20 md:px-8 md:py-28 dark:bg-ink-900/40"
    >
      <div className="mx-auto max-w-page">
        <SectionHeading eyebrow="Features" title="See where you stand">
          Your balances, your currencies and who owes who, all in one view.
        </SectionHeading>

        <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <FeatureCard
            icon="wallet"
            title="One total, every account"
            text="All your banks, savings and cash in one list, added up into a single total."
            className="md:col-span-2"
          >
            <TotalBreakdown />
          </FeatureCard>

          <FeatureCard
            icon="swap"
            title="Euros and dollars"
            text="Keep each account in euros or dollars and see your total in either one, with the European Central Bank's real exchange rate."
          >
            <p className="font-display text-2xl font-bold tabular-nums">Today’s rate</p>
            <ul className="mt-2 flex flex-wrap gap-2 text-sm font-semibold tabular-nums">
              {["1 € = 1,0704 $", "1 $ = 0,9342 €"].map((rate) => (
                <li
                  key={rate}
                  className="rounded-full bg-brand-50 px-3 py-1 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200"
                >
                  {rate}
                </li>
              ))}
            </ul>
          </FeatureCard>

          <FeatureCard
            icon="users"
            title="IOUs with friends"
            text="Money friends owe you and money you owe them. When it's paid, mark it as paid."
          >
            <ul className="space-y-2 text-sm tabular-nums">
              <li className="flex justify-between gap-4 rounded-tile bg-gain-50 px-3 py-2 text-gain-700 dark:bg-gain-400/15 dark:text-gain-100">
                <span>Marta owes you</span>
                <span className="font-semibold">+€120.00</span>
              </li>
              <li className="flex justify-between gap-4 rounded-tile bg-loss-50 px-3 py-2 text-loss-700 dark:bg-loss-400/15 dark:text-loss-100">
                <span>You owe Leo</span>
                <span className="font-semibold">−€45.00</span>
              </li>
            </ul>
          </FeatureCard>

          <FeatureCard
            icon="chart"
            title="Watch your total grow"
            text="Every day you update a balance, a new point is saved. See the trend, week by week."
          >
            <HistoryBars />
          </FeatureCard>

          <FeatureCard
            icon="shield"
            title="Wrong data never gets saved"
            text="Every balance and IOU is checked before it's saved, so a typo can't quietly change your total."
          >
            <div className="rounded-tile border border-loss-100 bg-loss-50 p-3 text-sm dark:border-loss-400/30 dark:bg-loss-400/10">
              <p className="font-semibold text-loss-700 dark:text-loss-400">Not saved</p>
              <p className="mt-1 text-ink-600 dark:text-ink-300">
                “Wallet (euros)”: only bank accounts can be negative.
              </p>
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}

