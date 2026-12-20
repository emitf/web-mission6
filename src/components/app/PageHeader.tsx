// The title block at the top of every app page (Server Component)
export default function PageHeader({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode; // a short description under the title
  action?: React.ReactNode; // e.g. the currency switch, on the right
}) {
  return (
    <header className="flex animate-fade-up flex-wrap items-end justify-between gap-4 motion-reduce:animate-none">
      <div>
        <p className="text-sm font-medium text-brand-700 dark:text-brand-300">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink-950 md:text-4xl dark:text-white">
          {title}
        </h1>
        {children && <p className="mt-2 max-w-xl text-ink-600 dark:text-ink-300">{children}</p>}
      </div>
      {action}
    </header>
  );
}
