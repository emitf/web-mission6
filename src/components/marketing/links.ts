// The landing page's section links, shared by the header, the mobile menu
// and the footer. They start with "/" so they also work from other pages
// (for example from a 404 page, "/#faq" goes back to the landing page's FAQ).
export type NavLink = { href: string; label: string };

export const landingLinks: NavLink[] = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#faq", label: "FAQ" },
];
