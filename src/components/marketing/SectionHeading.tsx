// The heading every section starts with: a small label, the title and
// an optional line of text. Centred, with a readable max width.
type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  children?: React.ReactNode; // the optional line of text under the title
};

export default function SectionHeading({ eyebrow, title, children }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="inline-block rounded-full border border-brand-200 bg-brand-50/60 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase backdrop-blur-md dark:border-white/15 dark:bg-white/5 dark:text-brand-300">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl text-balance font-extrabold text-ink-950 md:text-4xl xl:text-5xl dark:text-white">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg text-ink-600 dark:text-ink-300">{children}</p>}
    </div>
  );
}

