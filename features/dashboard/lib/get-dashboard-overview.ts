import { getUserSubscription } from "@/features/billing/server/subscription";
import {
  FREE_MONTHLY_LIMIT,
  getReviewsThisMonth,
} from "@/features/billing/server/usage";
import { getUserInstallationId } from "@/features/github/server/installation";
import { prisma } from "@/lib/db";

export async function getDashboardOverview(userId: string) {
  const [subscription, installationId, monthlyReviewCount] = await Promise.all([
    getUserSubscription(userId),
    getUserInstallationId(userId),
    getReviewsThisMonth(userId),
  ]);

  const isPro = subscription.plan === "pro" && subscription.status === "active";
  const monthlyLimit = isPro ? null : FREE_MONTHLY_LIMIT;

  if (!installationId) {
    return {
      plan: isPro ? "Pro" : "Free",
      monthlyReviewCount,
      monthlyLimit,
      repos: [],
      recentReviews: [],
    };
  }

  const [repos, recentReviews] = await Promise.all([
    prisma.repoSync.findMany({
      where: { installationId },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.pullRequest.findMany({
      where: { installationId },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return {
    plan: isPro ? "Pro" : "Free",
    monthlyReviewCount,
    monthlyLimit,
    repos,
    recentReviews,
  };
}
