// Layout for the public side of the site (the landing page).
// (marketing) is a route group: the brackets mean it does NOT appear in the
// URL, it only lets these pages share this header and footer, while the app
// pages in (app) get a completely different layout (a sidebar).
import Footer from "@/components/marketing/Footer";
import SiteHeader from "@/components/marketing/SiteHeader";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
