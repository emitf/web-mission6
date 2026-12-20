// "/dashboard" — the main screen of the app.
// For now it only shows the page header inside the app layout. The total,
// the accounts and the IOUs arrive in the next stages, once the API exists.
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <header className="animate-fade-up motion-reduce:animate-none">
      <p className="text-sm font-medium text-brand-700 dark:text-brand-300">Dashboard</p>
      <h1 className="mt-1 text-3xl font-extrabold text-ink-950 md:text-4xl dark:text-white">
        Your money, all in one place
      </h1>
      <p className="mt-2 max-w-xl text-ink-600 dark:text-ink-300">
        Your total, your accounts and who owes who will show up here.
      </p>
    </header>
  );
}
