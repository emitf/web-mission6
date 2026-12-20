"use client";
// 'use client' is REQUIRED here: an error page is an error boundary, which
// catches errors while the page renders, and it has a button with onClick.
// Both only exist in the browser.
//
// Shown when an app page throws an error it didn't expect. The sidebar
// stays, so you can still go somewhere else.
//
// retry() asks the server for the page again. (In this version of Next.js
// retry() is the recommended prop; older slides use reset(), which only
// re-renders without getting the data again.)
import { useEffect } from "react";
import Button from "@/components/ui/Button";
import { card } from "@/components/app/styles";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // In a real app this would go to an error-reporting service
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className={`${card} text-center`}>
      <h1 className="text-2xl font-extrabold text-ink-950 dark:text-white">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-ink-600 dark:text-ink-300">
        We couldn’t load this page. Your data is safe: try again in a moment.
      </p>
      <div className="mt-6 flex justify-center">
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    </div>
  );
}
