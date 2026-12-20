// "How it works": three steps in order.
//
// Layout: Flexbox, because it's a single line of equal steps.
// Mobile: a column, with a vertical line on the left like a timeline.
// From md (768px): a row of three, and the line moves to the top.
import Icon, { type IconName } from "@/components/ui/Icon";
import SectionHeading from "./SectionHeading";

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "wallet",
    title: "Add your accounts",
    text: "Banks, savings and cash, in euros or dollars. Just the name and how much is in it now.",
  },
  {
    icon: "refresh",
    title: "Update when you check",
    text: "Once a week, open your bank apps and type the new balances. All of them on one screen.",
  },
  {
    icon: "eye",
    title: "See your real total",
    text: "Everything added up and converted, plus what you owe and are owed. And how it changes over time.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-page">
        <SectionHeading eyebrow="How it works" title="Three steps, one minute a week">
          All you need is what’s in each account right now.
        </SectionHeading>

        <ol className="mt-14 flex flex-col gap-10 md:flex-row md:gap-8">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex-1 border-l-2 border-brand-200 pl-6 md:border-t-2 md:border-l-0 md:pt-8 md:pl-0 dark:border-brand-800"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-tile bg-linear-to-br from-brand-500 to-mist-600 text-white shadow-glow">
                  <Icon name={step.icon} className="size-6" />
                </span>
                <span className="font-display text-sm font-bold text-brand-700 tabular-nums dark:text-brand-300">
                  Step {index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-ink-950 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-ink-600 dark:text-ink-300">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

