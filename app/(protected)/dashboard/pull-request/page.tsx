import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getInstallationStatus } from "@/features/github/server/installation";
import { PrReviewsDashboard } from "@/features/reviews/components/pr-reviews-dashboard";
import { getPrReviews } from "@/features/reviews/server/get-pr-reviews";

export const metadata: Metadata = {
  title: "Pull Requests · Dashboard",
};

function PullRequestsNotConnected() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p className="text-sm text-muted-foreground">
        Install the GitHub App first to see pull request reviews.
      </p>
      <Button asChild>
        <Link href={DASHBOARD_ROUTES.github}>Go to GitHub App</Link>
      </Button>
    </div>
  );
}

export default async function DashboardPullRequestPage() {
  const session = await requireAuth();
  const installation = await getInstallationStatus(session.user.id);

  const header = (
    <DashboardHeader
      title="Pull Requests"
      description="Filter AI reviews, inspect Pinecone context, and retry failed runs."
    />
  );

  if (!installation.connected) {
    return (
      <>
        {header}
        <PullRequestsNotConnected />
      </>
    );
  }

  const data = await getPrReviews(session.user.id);

  return (
    <>
      {header}
      <PrReviewsDashboard
        reviews={data.reviews}
        summary={data.summary}
        repositories={data.repositories}
      />
    </>
  );
}

export const instant = false;
