// The Clear Count logo + name, linking to `href` (the landing page or the dashboard)
import Link from "next/link";

export default function Logo({ href = "/", size = "size-9" }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 dark:focus-visible:outline-brand-400"
    >
      {/* Decorative: the name next to it already says what it is */}
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG, nothing for next/image to optimise */}
      <img src="/logo.svg" alt="" className={size} />
      <span className="font-display text-lg font-bold tracking-tight">Clear Count</span>
    </Link>
  );
}
