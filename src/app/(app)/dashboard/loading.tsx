// Shown straight away while the dashboard is still getting its data on the
// server (the exchange rate comes from an outside API, which can be slow).
// Next.js wraps the page in <Suspense> with this as the fallback, and the
// sidebar (the layout) stays on screen: only the content area waits.
//
// It's ONLY in /dashboard on purpose. Showing a loading page starts sending
// the response, and once it has started the status code is already 200.
// If it were in (app)/, /accounts/a-wrong-slug would answer 200 instead of
// 404, because notFound() would run too late to change it.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-6 motion-reduce:animate-none">
      <div className="space-y-2">
        <div className="h-4 w-24 rounded-full bg-ink-200 dark:bg-ink-800" />
        <div className="h-9 w-72 max-w-full rounded-full bg-ink-200 dark:bg-ink-800" />
      </div>
      <div className="h-40 rounded-card bg-ink-200/70 dark:bg-ink-800/70" />
      <div className="h-64 rounded-card bg-ink-200/70 dark:bg-ink-800/70" />
    </div>
  );
}
