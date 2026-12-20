// Reusable button (from M5): one place for the button styles.
//
// With href it renders a Next.js <Link> (client-side navigation between
// pages, and it still works for "#section" links), without it a real <button>.
//   <Button href="/dashboard">Open the app</Button>
//   <Button variant="secondary" size="md" onClick={...}>Cancel</Button>
import Link from "next/link";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

// Each variant sets its own focus ring colour, so it is visible on its background
const variants = {
  primary:
    "bg-brand-600 text-white shadow-soft hover:bg-brand-700 hover:shadow-glow focus-visible:outline-brand-600 dark:bg-brand-600 dark:shadow-glow dark:hover:bg-brand-500 dark:hover:shadow-glow-lg dark:focus-visible:outline-brand-400",
  secondary:
    "border border-ink-200 bg-white/60 text-ink-800 backdrop-blur-md hover:border-brand-300 hover:bg-white/80 focus-visible:outline-brand-600 dark:border-white/15 dark:bg-white/5 dark:text-ink-100 dark:hover:border-brand-400/60 dark:hover:bg-white/10 dark:focus-visible:outline-brand-400",
  // White button for use on top of a blue background
  inverse:
    "bg-white text-brand-700 shadow-lift hover:bg-brand-50 focus-visible:outline-white dark:text-brand-800",
};

const sizes = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3.5",
};

type ButtonProps = {
  href?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  // Only for real buttons (without href)
  type?: "button" | "submit";
  disabled?: boolean;
};

export default function Button({
  href,
  variant = "primary",
  size = "lg",
  className = "",
  children,
  onClick,
  type = "button",
  disabled,
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
