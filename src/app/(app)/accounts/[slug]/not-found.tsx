// Shown when the account page calls notFound(): /accounts/an-account-that-doesnt-exist.
// It's more specific than the general 404 (src/app/not-found.tsx) and keeps
// the app's sidebar, because it's inside the (app) layout.
import Button from "@/components/ui/Button";
import { card } from "@/components/app/styles";

export default function AccountNotFound() {
  return (
    <div className={`${card} text-center`}>
      <p className="font-display text-5xl font-extrabold text-brand-600 dark:text-brand-400">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-ink-950 dark:text-white">
        This account doesn’t exist
      </h1>
      <p className="mx-auto mt-2 max-w-md text-ink-600 dark:text-ink-300">
        It may have been deleted, or the link is wrong.
      </p>
      <div className="mt-6 flex justify-center">
        <Button href="/accounts">See all accounts</Button>
      </div>
    </div>
  );
}
