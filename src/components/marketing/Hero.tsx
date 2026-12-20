// The hero: headline, short pitch, two buttons and a mock-up of the app.
//
// Layout: Grid. On mobile it's one column (text, then the mock-up).
// From lg (1024px) up it becomes two columns side by side.
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

// Example data for the mock-up. The three accounts add up to the total:
// 1,904.40 + 2,240.00 + 74.10 (the $80 converted) = 4,218.50
const accounts = [
  { name: "Everyday bank", type: "Bank", amount: "€1,904.40" },
  { name: "Savings", type: "Savings", amount: "€2,240.00" },
  { name: "Wallet", type: "Cash · USD", amount: "$80.00", converted: "≈ €74.10" },
];

const points = [
  "Just your balances, no transactions",
  "Any currency, real rates",
  "IOUs with friends",
];

function AppMockup() {
  return (
    <div
      className="mx-auto w-full max-w-sm animate-fade-up-late rounded-card border border-white/70 bg-white/60 p-5 shadow-lift backdrop-blur-xl motion-reduce:animate-none dark:border-white/10 dark:bg-white/5 dark:shadow-glow-lg"
      aria-label="Preview of the Clear Count app"
      role="img"
    >
      {/* Top: total + currency switch */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-ink-600 dark:text-ink-300">Total balance</p>
          <p className="mt-1 font-display text-4xl font-bold tracking-tight tabular-nums">
            €4,218.50
          </p>
          <p className="mt-1 text-sm font-medium text-gain-700 tabular-nums dark:text-gain-400">
            +€86.20 since last week
          </p>
        </div>
        <div className="flex rounded-full bg-ink-100/80 p-1 text-xs font-semibold dark:bg-white/10">
          <span className="rounded-full bg-white px-2.5 py-1 shadow-soft dark:bg-brand-600 dark:text-white dark:shadow-glow">
            €
          </span>
          <span className="px-2.5 py-1 text-ink-600 dark:text-ink-400">$</span>
          <span className="px-2.5 py-1 text-ink-600 dark:text-ink-400">£</span>
        </div>
      </div>

      {/* History chart */}
      <svg viewBox="0 0 200 60" className="mt-4 h-20 w-full" aria-hidden="true">
        <path
          d="M0 48 L25 44 L50 46 L75 36 L100 38 L125 28 L150 30 L175 18 L200 12 L200 60 L0 60 Z"
          className="fill-brand-100/60 dark:fill-brand-500/20"
        />
        <path
          d="M0 48 L25 44 L50 46 L75 36 L100 38 L125 28 L150 30 L175 18 L200 12"
          className="fill-none stroke-brand-600 dark:stroke-brand-400"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Accounts */}
      <ul className="mt-4 divide-y divide-ink-200/70 dark:divide-white/10">
        {accounts.map((account) => (
          <li key={account.name} className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-tile bg-mist-100 font-display text-sm font-bold text-mist-700 dark:bg-mist-400/15 dark:text-mist-400">
                {account.name[0]}
              </span>
              <div>
                <p className="text-sm font-semibold">{account.name}</p>
                <p className="text-xs text-ink-600 dark:text-ink-300">{account.type}</p>
              </div>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-sm font-semibold">{account.amount}</p>
              {account.converted && (
                <p className="text-xs text-ink-600 dark:text-ink-300">{account.converted}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* IOUs */}
      <div className="mt-2 grid grid-cols-2 gap-2 text-sm tabular-nums">
        <div className="rounded-tile bg-gain-50 p-3 dark:bg-gain-400/15">
          <p className="text-xs text-gain-700 dark:text-gain-100">Owed to you</p>
          <p className="font-semibold text-gain-700 dark:text-gain-100">+€120.00</p>
        </div>
        <div className="rounded-tile bg-loss-50 p-3 dark:bg-loss-400/15">
          <p className="text-xs text-loss-700 dark:text-loss-100">You owe</p>
          <p className="font-semibold text-loss-700 dark:text-loss-100">−€45.00</p>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section
      id="top"
      className="bg-aurora"
    >
      <div className="mx-auto grid max-w-page items-center gap-12 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-16 xl:py-28">
        {/* Text */}
        {/* Text: fades up on load, then the mock-up follows (animate-fade-up-late).
            motion-reduce: no animation for people who turned motion off. */}
        <div className="animate-fade-up text-center motion-reduce:animate-none lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3 py-1 text-sm font-medium text-brand-700 shadow-soft backdrop-blur-md dark:border-white/15 dark:bg-white/5 dark:text-brand-200 dark:shadow-none">
            <span className="size-2 rounded-full bg-gain-600 dark:bg-gain-400" aria-hidden="true" />
            Track your totals, not every expense
          </p>

          <h1 className="mt-6 text-5xl font-extrabold text-ink-950 md:text-6xl xl:text-hero dark:text-white">
            Know what you <span className="bg-linear-to-r from-brand-600 via-mist-600 to-gain-700 bg-clip-text text-transparent dark:from-brand-300 dark:via-mist-400 dark:to-gain-400">
              actually
            </span>{" "}
            have.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg text-ink-600 lg:mx-0 dark:text-ink-300">
            Your banks, your savings and the cash in your wallet, in any currency, plus what you
            owe friends and what they owe you. All in one total. Just update your balances whenever you check.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button href="/dashboard">
              Get started, it’s free
              <Icon name="arrowRight" className="size-4" />
            </Button>
            <Button href="#how-it-works" variant="secondary">
              See how it works
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-600 lg:justify-start dark:text-ink-300">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-gain-600 dark:text-gain-400" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* App mock-up */}
        <AppMockup />
      </div>
    </section>
  );
}

