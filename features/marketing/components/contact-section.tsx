import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

const CONTACT_CARDS = [
  {
    title: "Install the GitHub App",
    description:
      "Sign in, connect the repositories you choose, and start receiving pull request reviews.",
    href: SIGN_IN_PATH,
    label: "Get started",
  },
  {
    title: "Open the dashboard",
    description:
      "Check review history, repository sync status, billing, and GitHub App settings.",
    href: DASHBOARD_ROUTES.overview,
    label: "Go to dashboard",
  },
  {
    title: "Read the policies",
    description:
      "See how repository data, Pinecone vectors, and Razorpay billing are handled.",
    href: "/privacy",
    label: "View privacy",
  },
] as const;

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-28 border-b border-border/60 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <Badge variant="secondary" className="mb-4">
            Contact
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Need help with a repo or a plan?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Start from the dashboard, review the privacy notes, or sign in to
            install PR-Prahari on the repositories you choose.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
          {CONTACT_CARDS.map((card) => (
            <Card key={card.title} className="h-full">
              <CardHeader className="flex-1">
                <CardTitle>{card.title}</CardTitle>
                <CardDescription>{card.description}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Button asChild variant="outline" className="w-full">
                  <Link href={card.href}>
                    {card.label}
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
