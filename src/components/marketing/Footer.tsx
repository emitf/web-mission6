// Footer: logo + one line about the app, the section links, and a
// bottom line with the copyright.
//
// Layout: Flexbox. Stacked on mobile, one row from md (768px) with the
// logo on the left and the links on the right.
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { landingLinks } from "./links";

const links = [...landingLinks, { href: "/dashboard", label: "Open the app" }];

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 px-5 py-12 md:px-8 dark:border-ink-800">
      <div className="mx-auto max-w-page">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xs">
            <Logo size="size-8" />
            <p className="mt-3 text-sm text-ink-500 dark:text-ink-400">
              All your money in one total. Just update your balances whenever you check.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
              {links.map((link) => (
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
        </div>

        <p className="mt-10 border-t border-ink-100 pt-6 text-sm text-ink-500 dark:border-ink-800 dark:text-ink-400">
          © 2026 Clear Count · A Web Development I project
        </p>
      </div>
    </footer>
  );
}
