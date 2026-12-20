// The 404 page for any URL that doesn't exist (/something-random).
// Later, /accounts/[slug] will call notFound() for an account that doesn't
// exist and show its own, more specific version of this.
import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center bg-aurora px-5 py-16 text-center"
    >
      <Logo />
      <p className="mt-12 font-display text-7xl font-extrabold text-brand-600 tabular-nums md:text-8xl dark:text-brand-400">
        404
      </p>
      <h1 className="mt-4 text-3xl font-extrabold text-ink-950 md:text-4xl dark:text-white">
        This page doesn&apos;t add up
      </h1>
      <p className="mt-3 max-w-md text-ink-600 dark:text-ink-300">
        We looked in every account and couldn&apos;t find it. Maybe the link is old, or it was
        typed wrong.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/dashboard">Go to the dashboard</Button>
        <Button href="/" variant="secondary">
          <Icon name="arrowLeft" className="size-4" />
          Back to the home page
        </Button>
      </div>
    </main>
  );
}
