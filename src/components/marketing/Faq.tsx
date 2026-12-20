// FAQ with the native HTML <details> / <summary>: it opens and closes
// on its own, works with the keyboard and needs no React state.
//
// `group` on <details> + `group-open:` on the icon turns the + into
// an × (rotated 45°) when the question is open.
import Icon from "@/components/ui/Icon";
import SectionHeading from "./SectionHeading";

const questions = [
  {
    q: "Do I have to log every purchase?",
    a: "No. Clear Count never asks what you spent. You only type how much is in each account right now, whenever you check, and it works out the rest.",
  },
  {
    q: "Does it connect to my bank?",
    a: "No, and it never asks for your bank login. You look at your bank apps yourself and type the balances in. That's why it takes about a minute.",
  },
  {
    q: "Which currencies does it support?",
    a: "Euros and dollars. Each account is in one of them, and you can see your total in either, using the European Central Bank's exchange rate.",
  },
  {
    q: "How do IOUs work?",
    a: "Add money a friend owes you, or money you owe them. When it's paid, mark it as paid. Clicked by mistake? You can mark it as not paid again.",
  },
  {
    q: "What happens if I type something wrong?",
    a: "It isn't saved. Every balance and IOU is checked first, and the form tells you what's wrong under the field, like \"Only bank accounts can be negative\" or \"Use at most 2 decimals\". So your total stays right.",
  },
];

export default function Faq() {
  return (
    <section
      id="faq"
      className="scroll-mt-16 bg-ink-50 px-5 py-20 md:px-8 md:py-28 dark:bg-ink-900/40"
    >
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />

        <div className="mt-12 divide-y divide-ink-200 border-y border-ink-200 dark:divide-ink-800 dark:border-ink-800">
          {questions.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-tile py-5 font-semibold text-ink-950 transition-colors hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:text-lg dark:text-white dark:hover:text-brand-300 dark:focus-visible:outline-brand-400">
                {item.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none dark:bg-brand-950 dark:text-brand-300">
                  <Icon name="plus" className="size-4" />
                </span>
              </summary>
              <p className="pb-6 text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

