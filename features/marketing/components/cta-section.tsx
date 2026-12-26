import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ShineBorder } from "@/components/magicui/shine-border";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/features/auth/utils";

export function CtaSection() {
  return (
    <section
      id="cta"
      className="scroll-mt-28 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[24px] border border-border/70 bg-card px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
          <ShineBorder
            borderWidth={1.2}
            duration={12}
            shineColor={[
              "var(--foreground)",
              "var(--muted-foreground)",
              "var(--border)",
            ]}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_55%)]"
          />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            <Badge variant="secondary" className="mb-4">
              Start reviewing
            </Badge>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl md:text-4xl">
              Review the next pull request with a clearer signal.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground sm:mt-4 sm:text-base">
              Install the GitHub App, connect the repositories you choose, and
              get review comments on the lines that need attention.
            </p>

            <div className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href={SIGN_IN_PATH}>
                  Get started
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Link href="#pricing">See plans</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
