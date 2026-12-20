// "/" — the Clear Count landing page from M5, now a Server Component.
// It's all static content, so Next.js renders it once at build time
// and every visitor gets the same ready-made HTML.
import CallToAction from "@/components/marketing/CallToAction";
import Faq from "@/components/marketing/Faq";
import Features from "@/components/marketing/Features";
import ForYou from "@/components/marketing/ForYou";
import Hero from "@/components/marketing/Hero";
import HowItWorks from "@/components/marketing/HowItWorks";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Features />
      <ForYou />
      <Faq />
      <CallToAction />
    </>
  );
}
