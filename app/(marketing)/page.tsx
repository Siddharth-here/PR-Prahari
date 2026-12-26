import { CtaSection } from "@/features/marketing/components/cta-section";
import { FaqSection } from "@/features/marketing/components/faq-section";
import { FeaturesGrid } from "@/features/marketing/components/features-grid";
import { HeroSection } from "@/features/marketing/components/hero-section";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { PricingSection } from "@/features/marketing/components/pricing-section";

export default function LandingPage() {
  return (
    <div className="flex w-full flex-col">
      <HeroSection
        headline="Review pull requests with a clearer signal."
        subheadline="Catch risk earlier, keep reviews focused, and ship with more confidence."
        primaryCtaLabel="Get started"
        secondaryCtaLabel="See how it works"
        secondaryCtaHref="#how-it-works"
      />

      <FeaturesGrid />

      <HowItWorks />

      <PricingSection />

      <FaqSection />

      <CtaSection />
    </div>
  );
}
export const instant = false