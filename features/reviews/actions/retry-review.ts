"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getServerSession } from "@/features/auth/actions";
import { canUserReview } from "@/features/billing/server/usage";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getUserInstallationId } from "@/features/github/server/installation";
import { inngest } from "@/features/inngest/client";
import { prisma } from "@/lib/db";
import { canRetryReview, isPendingReviewStatus } from "../lib/status";

export async function retryPullRequestReview(pullRequestId: string) {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  const installationId = await getUserInstallationId(session.user.id);

  if (!installationId) {
    redirect(DASHBOARD_ROUTES.github);
  }

  const pullRequest = await prisma.pullRequest.findFirst({
    where: {
      id: pullRequestId,
      installationId,
    },
  });

  if (!pullRequest) {
    return { ok: false as const, error: "Pull request not found." };
  }

  if (isPendingReviewStatus(pullRequest.status)) {
    return { ok: false as const, error: "This review is already in progress." };
  }

  if (!canRetryReview(pullRequest.status)) {
    return { ok: false as const, error: "This review cannot be retried yet." };
  }

  const allowed = await canUserReview(session.user.id);

  if (!allowed) {
    await prisma.pullRequest.update({
      where: { id: pullRequest.id },
      data: {
        status: "rate_limited",
        failureReason: "Monthly free review limit reached.",
      },
    });

    revalidatePath(DASHBOARD_ROUTES.pullRequest);
    revalidatePath(DASHBOARD_ROUTES.overview);

    return {
      ok: false as const,
      error: "Monthly free review limit reached. Upgrade to Pro to retry.",
    };
  }

  await prisma.pullRequest.update({
    where: { id: pullRequest.id },
    data: {
      status: "pending",
      failureReason: null,
    },
  });

  try {
    await inngest.send({
      name: "github/pr.received",
      data: { pullRequestId: pullRequest.id },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not queue the review.";

    await prisma.pullRequest.update({
      where: { id: pullRequest.id },
      data: {
        status: "failed",
        failureReason: message,
      },
    });

    revalidatePath(DASHBOARD_ROUTES.pullRequest);
    revalidatePath(DASHBOARD_ROUTES.overview);

    return { ok: false as const, error: message };
  }

  revalidatePath(DASHBOARD_ROUTES.pullRequest);
  revalidatePath(DASHBOARD_ROUTES.overview);

  return { ok: true as const };
}
