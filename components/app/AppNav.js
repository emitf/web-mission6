"use client";
// 'use client': it needs usePathname() to know which page you're on, and
// that hook only works in client components.
//
// Highlights the current section. "/accounts/main-bank" still highlights
// "Accounts", because it starts with "/accounts".
import { usePathname } from "next/navigation";
import NavList, { navItems } from "./NavList";

export default function AppNav() {
  const pathname = usePathname();
  const active = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return <NavList activeHref={active?.href} />;
}
