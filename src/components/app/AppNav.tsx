"use client";
// 'use client': it needs usePathname() to know which page you're on, and
// that hook only works in client components. It's a small leaf: just the
// list of links. The sidebar around it (logo, layout) stays on the server.
//
// Desktop (lg): a vertical list in the sidebar.
// Mobile: a tab bar fixed to the bottom of the screen, easy to reach with a thumb.
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/ui/Icon";

const navItems: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/accounts", label: "Accounts", icon: "wallet" },
  { href: "/history", label: "History", icon: "chart" },
  { href: "/friends", label: "Friends", icon: "users" },
];

export default function AppNav() {
  const pathname = usePathname();

  // "/accounts/main-bank" still highlights "Accounts", because it starts with "/accounts/"
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="App"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-100 bg-white/90 backdrop-blur-xl lg:static lg:mt-8 lg:border-0 lg:bg-transparent lg:backdrop-blur-none dark:border-ink-800 dark:bg-ink-950/90 lg:dark:bg-transparent"
    >
      <ul className="flex justify-around lg:flex-col lg:gap-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <li key={item.href} className="flex-1 lg:flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 lg:flex-row lg:gap-3 lg:rounded-tile lg:text-sm dark:focus-visible:outline-brand-400 ${
                  active
                    ? "text-brand-700 lg:bg-brand-50 dark:text-brand-300 lg:dark:bg-brand-400/10"
                    : "text-ink-600 hover:text-ink-900 lg:hover:bg-ink-100 dark:text-ink-300 dark:hover:text-white lg:dark:hover:bg-ink-800"
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
