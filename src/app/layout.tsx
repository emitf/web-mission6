// Root layout: the <html> and <body> every page shares.
// Each half of the site adds its own layout on top of this one:
//   app/(marketing)/layout.tsx → the landing page (header + footer)
//   app/(app)/layout.tsx       → the app itself (sidebar)
import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own
// domain, so there's no request to Google when someone visits the page.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

export const metadata: Metadata = {
  title: {
    default: "Clear Count · Know what you actually have",
    // Pages set their own title and it fills the %s: "Dashboard · Clear Count"
    template: "%s · Clear Count",
  },
  description: "Clear Count: see all your money in one place, without tracking every expense.",
};

// The theme lives in the browser (localStorage), which the server can't see.
// This tiny script runs while the HTML is being read, BEFORE the first paint,
// so a dark-mode user never sees a white flash. (The same idea as the script
// in the M5 index.html, adapted to Next.js.)
const themeScript = `(function(){try{var s=localStorage.getItem("theme");var d=s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the script above may add the "dark" class
    // before React loads, and that difference is on purpose.
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} motion-safe:scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {/* Skip link: invisible until you press Tab */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-brand-600 focus:px-5 focus:py-3 focus:font-semibold focus:text-white focus:shadow-lift"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
