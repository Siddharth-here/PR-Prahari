import { getUserInstallationId } from "@/features/github/server/installation";
import { prisma } from "@/lib/db";
import { parseContextSources } from "../lib/status";
import type { PrReviewListItem, PrReviewSummary } from "../lib/types";
import { isFailedReviewStatus } from "../lib/status";

export async function getPrReviews(userId: string): Promise<{
  reviews: PrReviewListItem[];
  summary: PrReviewSummary;
  repositories: string[];
}> {
  const installationId = await getUserInstallationId(userId);

  if (!installationId) {
    return {
      reviews: [],
      summary: { total: 0, reviewed: 0, failed: 0, contextGrounded: 0 },
      repositories: [],
    };
  }

  const rows = await prisma.pullRequest.findMany({
    where: { installationId },
    orderBy: { updatedAt: "desc" },
  });

  const reviews = rows.map((row) => ({
    id: row.id,
    repoFullName: row.repoFullName,
    prNumber: row.prNumber,
    title: row.title,
    authorLogin: row.authorLogin,
    status: row.status,
    reviewComment: row.reviewComment,
    failureReason: row.failureReason,
    contextSnippetCount: row.contextSnippetCount,
    contextSources: parseContextSources(row.contextSources),
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const repositories = [...new Set(reviews.map((review) => review.repoFullName))].sort();

  return {
    reviews,
    repositories,
    summary: {
      total: reviews.length,
      reviewed: reviews.filter((review) => review.status === "reviewed").length,
      failed: reviews.filter((review) => isFailedReviewStatus(review.status)).length,
      contextGrounded: reviews.filter(
        (review) =>
          review.status === "reviewed" && review.contextSnippetCount > 0
      ).length,
    },
  };
}
