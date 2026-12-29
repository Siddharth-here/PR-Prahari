import AnimatedContent from "@/components/magicui/AnimatedContent";
import { CtaSection } from "@/features/marketing/components/cta-section";
import { FaqSection } from "@/features/marketing/components/faq-section";
import { FeaturesGrid } from "@/features/marketing/components/features-grid";
import { HeroSection } from "@/features/marketing/components/hero-section";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { PricingSection } from "@/features/marketing/components/pricing-section";

export default function LandingPage() {
  return (
    <div className="flex w-full flex-col">
      <AnimatedContent
        trigger="mount"
        distance={36}
        duration={0.7}
        className="w-full"
      >
        <HeroSection
          headline="Review pull requests with a clearer signal."
          subheadline="Catch risk earlier, keep reviews focused, and ship with more confidence."
          primaryCtaLabel="Get started"
          secondaryCtaLabel="See how it works"
          secondaryCtaHref="#how-it-works"
        />
      </AnimatedContent>

      <AnimatedContent distance={48} duration={0.75} className="w-full">
        <FeaturesGrid />
      </AnimatedContent>

      <AnimatedContent distance={48} duration={0.75} className="w-full">
        <HowItWorks />
      </AnimatedContent>

      <AnimatedContent distance={48} duration={0.75} className="w-full">
        <PricingSection />
      </AnimatedContent>

      <AnimatedContent distance={40} duration={0.7} className="w-full">
        <FaqSection />
      </AnimatedContent>

      <AnimatedContent distance={40} duration={0.7} className="w-full">
        <CtaSection />
      </AnimatedContent>
    </div>
  );
}
export const instant = false