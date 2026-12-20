// Layout for the app itself (/dashboard, /accounts/..., /friends).
// (app) is a route group, like (marketing): it doesn't change the URL.
// It gives every app page the same shell: a sidebar on desktop and a top
// bar + bottom tab bar on mobile. It's nested inside the root layout.
import AppNav from "@/components/app/AppNav";
import QueryProvider from "@/components/forms/QueryProvider";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink-50 lg:grid lg:grid-cols-[16rem_1fr] dark:bg-ink-950">
      {/* Desktop: sidebar. Mobile: a top bar (logo + theme) and a bottom tab bar */}
      {/* No backdrop-blur here on purpose: a blur turns the aside into the
          reference box for `position: fixed`, and the mobile tab bar inside it
          would stick to the top of the aside instead of the bottom of the screen. */}
      <aside className="sticky top-0 z-20 border-b border-ink-100 bg-white px-5 py-3 lg:h-dvh lg:border-r lg:border-b-0 lg:px-4 lg:py-6 dark:border-ink-800 dark:bg-ink-900">
        {/* Logo on the left, theme toggle on the right (in both layouts) */}
        <div className="flex items-center justify-between gap-4 lg:pl-2">
          <Logo href="/dashboard" />
          <ThemeToggle />
        </div>

        {/* On mobile the nav becomes a tab bar fixed to the bottom (see AppNav) */}
        <AppNav />
      </aside>

      {/* pb-24: room for the mobile tab bar so it never covers the content */}
      <main id="main" className="min-w-0 px-5 pt-8 pb-24 md:px-8 lg:px-12 lg:pt-12 lg:pb-12">
        {/* The forms use TanStack Query, which needs this provider around them.
            The pages passed in as children are still Server Components. */}
        <QueryProvider>
          <div className="mx-auto max-w-5xl">{children}</div>
        </QueryProvider>
      </main>
    </div>
  );
}
