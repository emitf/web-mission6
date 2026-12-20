"use client";
// 'use client': the menu needs state (open / closed), click handlers and
// listeners for Escape and the window width. All of that only exists in
// the browser.
//
// The menu button (only on mobile) and the panel that drops down under
// the header with the section links and the "Open the app" button.
import Link from "next/link";
import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { iconButton } from "@/components/ui/styles";
import type { NavLink } from "./links";

export default function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // While the menu is open: close it with Escape, and also when the
  // screen gets wide enough (md, 768px) to show the normal links.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 48rem)");
    const onResize = () => {
      if (wide.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`${iconButton} md:hidden`}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        <Icon name={open ? "close" : "menu"} />
      </button>

      {/* The panel hangs from the bottom of the sticky header (top-full) */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full border-y border-ink-100 bg-white/95 px-5 pt-2 pb-5 backdrop-blur-xl md:hidden dark:border-ink-800 dark:bg-ink-950/95"
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="block rounded-tile px-3 py-3 font-medium text-ink-700 hover:bg-ink-50 focus-visible:outline-2 focus-visible:outline-brand-600 dark:text-ink-200 dark:hover:bg-ink-900 dark:focus-visible:outline-brand-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Button href="/dashboard" onClick={close} className="mt-3 w-full">
            Open the app
          </Button>
        </nav>
      )}
    </>
  );
}
