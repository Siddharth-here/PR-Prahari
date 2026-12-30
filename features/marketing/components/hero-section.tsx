import Link from "next/link";
import {
  ArrowRight,
  FileCode2,
  GitPullRequest,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { TextGenerateEffect } from "@/components/aceternity/text-generate-effect";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { Separator } from "@/components/ui/separator";

export interface HeroSectionProps {
  badgeText?: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref?: string;
  secondaryCtaLabel: string;
  secondaryCtaHref?: string;
  highlights?: readonly string[];
}

export function HeroSection({
  badgeText = "AI Pull Request & Repo Intelligence",
  headline,
  subheadline,
  primaryCtaLabel,
  primaryCtaHref = "/sign-in",
  secondaryCtaLabel,
  secondaryCtaHref = "#how-it-works",
  highlights = [
    "GitHub App webhooks & checks",
    "Vector-indexed repo context via Pinecone",
    "Background jobs powered by Inngest",
  ],
}: HeroSectionProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/60 bg-background">
      <BackgroundBeams />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--background)_100%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 md:py-24 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="secondary"
            className="mb-4 max-w-full gap-1.5 px-2.5 py-1 text-[11px] font-medium whitespace-normal sm:mb-6 sm:px-3 sm:text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="text-pretty">{badgeText}</span>
          </Badge>

          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
            <TextGenerateEffect
              words={headline}
              className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl lg:text-6xl"
            />
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground sm:mt-6 sm:text-base md:text-lg">
            {subheadline}
          </p>

          <div className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-9 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href={primaryCtaHref}>
                {primaryCtaLabel}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Link href={secondaryCtaHref}>{secondaryCtaLabel}</Link>
            </Button>
          </div>

          <ul className="mt-8 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex max-w-full items-center gap-2 text-left sm:text-center"
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <Card className="relative mx-auto mt-10 w-full max-w-5xl gap-0 overflow-hidden rounded-2xl bg-card/95 py-0 shadow-xl ring-1 ring-foreground/10 backdrop-blur-sm sm:mt-14">
          <BorderBeam
            size={80}
            duration={8}
            borderWidth={1.5}
            colorFrom="var(--foreground)"
            colorTo="var(--muted-foreground)"
          />

          <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <GitPullRequest className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-medium text-foreground">
                  Harden Razorpay webhook verification
                </p>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  acme/api-gateway · #418
                </p>
              </div>
              <Badge variant="secondary" className="gap-1">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Reviewed in 8.4s
              </Badge>
            </div>
            <Badge variant="outline" className="w-fit font-mono text-[11px]">
              pinecone · 14 handlers indexed
            </Badge>
          </div>

          <Separator />

          <div className="p-3 sm:p-5">
            <CodeBlock size="sm" className="rounded-xl bg-background">
              <CodeBlockHeader className="border-b border-border/70 bg-muted/40 px-3 py-2.5 pt-2.5">
                <FileCode2 className="size-3.5 shrink-0" aria-hidden="true" />
                <CodeBlockTitle className="font-mono text-[11px] font-normal text-muted-foreground sm:text-xs">
                  src/app/api/webhooks/razorpay/route.ts
                </CodeBlockTitle>
                <span className="ms-auto shrink-0 font-mono text-[11px]">
                  <span className="text-(--status-pass)">+4</span>{" "}
                  <span className="text-destructive">−1</span>
                </span>
              </CodeBlockHeader>

              <CodeBlockContent wrap className="overflow-x-auto py-0">
                <CodeBlockLine className="whitespace-pre-wrap wrap-break-word text-muted-foreground sm:break-normal">
                  <span className="me-3 inline-block w-6 select-none text-end opacity-50">
                    41
                  </span>
                  const signature = req.headers.get(&quot;x-razorpay-signature&quot;);
                </CodeBlockLine>
                <CodeBlockLine
                  variant="removed"
                  className="whitespace-pre-wrap wrap-break-word text-destructive sm:break-normal"
                >
                  <span className="me-3 inline-block w-6 select-none text-end opacity-60">
                    42
                  </span>
                  if (signature === expected) return NextResponse.json(&#123; ok: true &#125;);
                </CodeBlockLine>
                <CodeBlockLine
                  variant="added"
                  className="whitespace-pre-wrap wrap-break-word bg-[color-mix(in_oklch,var(--status-pass)_12%,transparent)] text-[var(--status-pass)] sm:break-normal"
                >
                  <span className="me-3 inline-block w-6 select-none text-end opacity-60">
                    42
                  </span>
                  if (verifyHmacTimingSafe(signature, expected)) return NextResponse.json(&#123; ok: true &#125;);
                </CodeBlockLine>
              </CodeBlockContent>
            </CodeBlock>

            <div className="mt-3 rounded-xl border border-border/80 bg-muted/30 p-3 sm:mt-4 sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Avatar size="sm" className="bg-muted">
                  <AvatarFallback className="bg-muted text-foreground">
                    <Sparkles className="size-3" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>
                <span className="font-heading text-xs font-semibold text-foreground">
                  pr-prahari[bot]
                </span>
                <Badge variant="outline" className="text-[11px] text-muted-foreground">
                  bot
                </Badge>
                <Badge
                  variant="secondary"
                  className="gap-1 bg-[color-mix(in_oklch,var(--status-warn)_16%,transparent)] text-(--status-warn)"
                >
                  <ShieldAlert className="size-3" aria-hidden="true" />
                  Timing-attack risk caught
                </Badge>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Direct string comparison (
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">
                  ===
                </code>
                ) leaks signature length via timing. Matched your existing{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">
                  verifyHmacTimingSafe
                </code>{" "}
                helper in{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">
                  lib/crypto.ts
                </code>
                .
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
