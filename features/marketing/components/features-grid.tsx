import {
  IconBrandGithub,
  IconBrain,
  IconClockBolt,
  IconCode,
  IconMessageDots,
  IconShieldCheck,
  IconVector,
  IconWebhook,
} from "@tabler/icons-react";

import { FeaturesSection } from "@/components/aceternity/features-section";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    title: "GitHub App reviews",
    description:
      "Install once, then review every pull request with checks, comments, and status updates.",
    icon: <IconBrandGithub />,
  },
  {
    title: "Webhook-driven sync",
    description:
      "React to opened, synchronized, and reopened pull requests as soon as GitHub sends the event.",
    icon: <IconWebhook />,
  },
  {
    title: "Repo context retrieval",
    description:
      "Match changed files against indexed handlers so reviews use the code that actually surrounds the diff.",
    icon: <IconVector />,
  },
  {
    title: "Background review jobs",
    description:
      "Queue analysis work so large diffs stay responsive and retries stay reliable.",
    icon: <IconClockBolt />,
  },
  {
    title: "Inline risk comments",
    description:
      "Post findings on the exact lines that need attention, with the helper or pattern that should replace them.",
    icon: <IconMessageDots />,
  },
  {
    title: "Security guardrails",
    description:
      "Catch unsafe comparisons, missing verification, and other high-risk changes before merge.",
    icon: <IconShieldCheck />,
  },
  {
    title: "Diff-aware summaries",
    description:
      "Summarize what changed, why it matters, and which nearby files a reviewer should open next.",
    icon: <IconCode />,
  },
  {
    title: "Model-backed analysis",
    description:
      "Combine repository context with model reasoning so comments stay specific to the pull request.",
    icon: <IconBrain />,
  },
] as const;

export function FeaturesGrid() {
  return (
    <section
      id="features"
      className="scroll-mt-28 border-b border-border/60 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
          <Badge variant="secondary" className="mb-4">
            Product capabilities
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Everything a pull request review needs
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            GitHub webhooks, repository context, and review comments that point
            to the exact risk.
          </p>
        </div>

        <FeaturesSection features={FEATURES} />
      </div>
    </section>
  );
}
