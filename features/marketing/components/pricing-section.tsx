"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";
import { IconCheck } from "@tabler/icons-react";

import PixelCard from "@/components/magicui/PixelCard";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { ShineBorder } from "@/components/magicui/shine-border";
import { Badge } from "@/components/ui/badge";
import { PLAN_DETAILS } from "@/features/settings/lib/plan-detail";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

const PLANS = [
  {
    id: "free",
    name: PLAN_DETAILS.free.label,
    price: "₹0",
    suffix: "/month",
    description: "Review pull requests on a small monthly quota.",
    features: PLAN_DETAILS.free.features,
    cta: "Get started",
    href: "/sign-in",
    featured: false,
  },
  {
    id: "pro",
    name: PLAN_DETAILS.pro.label,
    price: "Unlimited",
    suffix: "reviews",
    description: "For teams that review pull requests every day.",
    features: PLAN_DETAILS.pro.features,
    cta: "Upgrade to Pro",
    href: "/sign-in",
    featured: true,
  },
  {
    id: "teams",
    name: "Teams",
    price: "Custom",
    suffix: "",
    description: "A setup for larger orgs, security review, and onboarding.",
    features: [
      "Everything in Pro",
      "Shared review workflow",
      "Priority onboarding help",
    ],
    cta: "Talk to us",
    href: "#contact",
    featured: false,
  },
] as const;

const CARD_SURFACE = {
  dark: "bg-[linear-gradient(180deg,#17151c_0%,#0f0e13_100%)] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.85),0_8px_18px_-10px_rgba(0,0,0,0.6)]",
  light:
    "bg-[linear-gradient(180deg,#ffffff_0%,#f6f6f8_100%)] shadow-[0_24px_48px_-26px_rgba(24,24,27,0.32),0_8px_18px_-12px_rgba(24,24,27,0.18)]",
} as const;

const CARD_RIM = {
  dark: "pointer-events-none absolute inset-0 z-[2] rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]",
  light:
    "pointer-events-none absolute inset-0 z-[2] rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(24,24,27,0.08),inset_0_1px_0_rgba(255,255,255,1)]",
} as const;

type Plan = (typeof PLANS)[number];

function PlanCardBody({
  plan,
  isLight,
  onCta,
}: {
  plan: Plan;
  isLight: boolean;
  onCta: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col text-left">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
            {plan.name}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {plan.description}
          </p>
        </div>
        {plan.featured ? <Badge variant="secondary">Popular</Badge> : null}
      </div>

      <div className="mt-6 flex items-end gap-1.5">
        <span className="font-heading text-4xl font-semibold tracking-tight text-foreground">
          {plan.price}
        </span>
        {plan.suffix ? (
          <span className="mb-1 text-sm text-muted-foreground">{plan.suffix}</span>
        ) : null}
      </div>

      <ul className="mt-6 flex flex-1 flex-col gap-3">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2 text-sm text-foreground"
          >
            <IconCheck
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <ShimmerButton
        type="button"
        shimmerColor={isLight ? "#ffffff" : "#f4f4f5"}
        background={
          plan.featured
            ? isLight
              ? "rgba(24, 24, 27, 1)"
              : "rgba(9, 9, 11, 1)"
            : isLight
              ? "rgba(39, 39, 42, 1)"
              : "rgba(24, 24, 27, 1)"
        }
        shimmerDuration={plan.featured ? "2.4s" : "3.2s"}
        borderRadius="999px"
        className="mt-8 h-11 w-full px-4 py-0 text-sm font-heading"
        onClick={onCta}
      >
        <span className="relative z-10">{plan.cta}</span>
      </ShimmerButton>
    </div>
  );
}

function StaticPlanCard({
  theme,
  children,
}: {
  theme: "dark" | "light";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative grid h-auto min-h-[28rem] w-full place-items-stretch overflow-hidden rounded-[20px] p-6 sm:min-h-[30rem] sm:p-7",
        CARD_SURFACE[theme],
      )}
    >
      <div className="relative z-[1] h-full w-full">{children}</div>
      <span aria-hidden="true" className={CARD_RIM[theme]} />
    </div>
  );
}

export function PricingSection() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const theme = mounted && resolvedTheme === "light" ? "light" : "dark";
  const isLight = theme === "light";
  const shineColor = isLight
    ? ["#18181b", "#71717a", "#d4d4d8"]
    : ["#fafafa", "#a1a1aa", "#52525b"];

  const goToPlan = (href: string) => {
    if (href.startsWith("#")) {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", href);
      return;
    }
    router.push(href);
  };

  return (
    <section
      id="pricing"
      className="scroll-mt-28 border-b border-border/60 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <Badge variant="secondary" className="mb-4">
            Plans
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Start free, upgrade when reviews become daily
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Free includes 5 AI reviews each month. Pro removes the monthly cap.
          </p>
        </div>

        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {PLANS.map((plan, index) => {
            const body = (
              <PlanCardBody
                plan={plan}
                isLight={isLight}
                onCta={() => goToPlan(plan.href)}
              />
            );

            return (
              <div
                key={plan.id}
                className={cn(
                  "relative h-full overflow-hidden rounded-[20px]",
                  plan.featured && "md:-translate-y-2",
                )}
              >
                {plan.featured ? (
                  <PixelCard
                    theme={theme}
                    variant="default"
                    speed={18}
                    introDelay={index * 180}
                    trigger="hover"
                    radius={20}
                    opacity={0.85}
                    fade={0.32}
                    clickPulse={false}
                    noFocus
                    className="h-auto min-h-[28rem] w-full place-items-stretch p-6 sm:min-h-[30rem] sm:p-7"
                  >
                    {body}
                  </PixelCard>
                ) : (
                  <StaticPlanCard theme={theme}>{body}</StaticPlanCard>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
                >
                  <span
                    className={cn(
                      "absolute inset-y-[-18%] left-0 w-[46%] bg-gradient-to-r from-transparent to-transparent motion-safe:animate-gloss-sweep",
                      isLight ? "via-white/75" : "via-white/22",
                      plan.featured && (isLight ? "via-white/90" : "via-white/30"),
                    )}
                    style={{ animationDelay: `${index * 0.85}s` }}
                  />
                </span>
                <ShineBorder
                  borderWidth={plan.featured ? 1.6 : 1.2}
                  duration={plan.featured ? 8 : 12}
                  shineColor={shineColor}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
