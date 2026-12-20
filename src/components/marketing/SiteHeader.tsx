// The landing page's top bar: logo, section links, theme toggle and the
// button that opens the app.
//
// In M5 the whole header was a client component, because the mobile menu
// needs state. Here the header is a SERVER component: only the two small
// interactive pieces (ThemeToggle and MobileMenu) are client components,
// so the rest of the header ships no JavaScript to the browser.
import Link from "next/link";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import MobileMenu from "./MobileMenu";
import { landingLinks } from "./links";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/70">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-5 md:px-8">
        <Logo />

        {/* Links: only from md up */}
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {landingLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-sm text-ink-600 transition-colors hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 dark:text-ink-300 dark:hover:text-brand-300 dark:focus-visible:outline-brand-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          {/* Main button: only from md up (on mobile it's inside the menu) */}
          <div className="ml-2 hidden md:block">
            <Button href="/dashboard" size="md">
              Open the app
            </Button>
          </div>

          <MobileMenu links={landingLinks} />
        </div>
      </div>
    </header>
  );
}
