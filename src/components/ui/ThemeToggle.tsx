"use client";
// 'use client': it needs a click handler and the browser's localStorage,
// which only exist in the browser.
//
// Light / dark switch. Unlike M5's useTheme hook, there's no React state:
// the .dark class on <html> (set before paint by the script in app/layout.tsx)
// IS the state. Both icons are rendered and CSS shows the right one
// (dark:hidden / dark:block), so the server and the browser render exactly
// the same HTML and there's no hydration mismatch or icon flicker.
import Icon from "./Icon";
import { iconButton } from "./styles";

export default function ThemeToggle() {
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={iconButton}
      aria-label="Switch between light and dark mode"
    >
      <Icon name="moon" className="size-5 dark:hidden" />
      <Icon name="sun" className="hidden size-5 dark:block" />
    </button>
  );
}
