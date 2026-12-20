// "Is Clear Count for you?": the situations the app is made for.
//
// Layout: one card with a Grid inside. One column on mobile, two
// columns from md (768px), so the four points form a 2 × 2 block.
import Icon from "@/components/ui/Icon";
import SectionHeading from "./SectionHeading";

const reasons = [
  {
    title: "You have money in more than one place",
    text: "A couple of banks, a savings account, cash savings at home.",
  },
  {
    title: "You use more than one currency",
    text: "Accounts in euros, dollars or pounds, all added up in the one you choose.",
  },
  {
    title: "Friends owe you money, or you owe them",
    text: "Dinners, trips and tickets you paid for, kept apart from your accounts.",
  },
  {
    title: "You want to watch your savings grow",
    text: "Every update adds a point to your history, so you can see the trend.",
  },
];

export default function ForYou() {
  return (
    <section className="bg-aurora px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-page">
        <SectionHeading eyebrow="Who it's for" title="Is Clear Count for you?">
          If any of these sound like you, it probably is.
        </SectionHeading>

        <div className="mx-auto mt-14 max-w-4xl rounded-card border border-brand-300 bg-white/60 p-6 shadow-glow-lg backdrop-blur-xl md:p-10 dark:border-brand-400/40 dark:bg-white/5">
          <ul className="grid gap-8 md:grid-cols-2 md:gap-10">
            {reasons.map((reason) => (
              <li key={reason.title} className="flex items-start gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gain-100 text-gain-700 dark:bg-gain-400/15 dark:text-gain-400">
                  <Icon name="check" className="size-4" />
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold tracking-normal text-ink-950 dark:text-white">
                    {reason.title}
                  </h3>
                  <p className="mt-1 text-ink-600 dark:text-ink-300">{reason.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-ink-500 dark:text-ink-400">
          Want to see where every euro goes? A budgeting app is the right tool for that. Clear Count
          is for knowing how much you have.
        </p>
      </div>
    </section>
  );
}

