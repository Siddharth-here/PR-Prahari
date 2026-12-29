import { getUserSubscription } from "@/features/billing/server/subscription";
import { getUsageSummary } from "@/features/billing/server/usage";
import { prisma } from "@/lib/db";
import {
  DEFAULT_REVIEW_PREFERENCES,
  isReviewSeverityThreshold,
} from "../lib/review-preferences";
import { UserSettings } from "../types";

export async function getUserSettings(userId: string): Promise<UserSettings> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      image: true,
      createdAt: true,
      plan: true,
      subscriptionStatus: true,
      subscriptionRenewsAt: true,
      autoReviewEnabled: true,
      reviewSeverityThreshold: true,
      ignoredGlobPatterns: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const subscription = await getUserSubscription(userId);
  const usage = await getUsageSummary(userId);
  const severity = isReviewSeverityThreshold(user.reviewSeverityThreshold)
    ? user.reviewSeverityThreshold
    : DEFAULT_REVIEW_PREFERENCES.reviewSeverityThreshold;

  return {
    profile: {
      name: user.name,
      email: user.email,
      image: user.image,
      memberSince: user.createdAt.toISOString(),
    },
    subscription,
    billing: {
      plan: user.plan === "pro" ? "pro" : "free",
      status: user.subscriptionStatus,
      renewsAt: user.subscriptionRenewsAt?.toISOString() ?? null,
    },
    usage,
    preferences: {
      autoReviewEnabled: user.autoReviewEnabled,
      reviewSeverityThreshold: severity,
      ignoredGlobPatterns:
        user.ignoredGlobPatterns ?? DEFAULT_REVIEW_PREFERENCES.ignoredGlobPatterns,
    },
  };
}

export async function getReviewPreferencesForUser(userId: string) {
  const settings = await getUserSettings(userId);
  return settings.preferences;
}
