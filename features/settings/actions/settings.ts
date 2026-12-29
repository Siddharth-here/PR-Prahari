"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getServerSession } from "@/features/auth/actions";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { prisma } from "@/lib/db";
import {
  isReviewSeverityThreshold,
  type ReviewSeverityThreshold,
} from "../lib/review-preferences";
import {
  deleteUserWorkspaceData,
  purgeUserPineconeVectors,
} from "../server/workspace";

async function requireUserId() {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session.user.id;
}

function revalidateSettings() {
  revalidatePath(DASHBOARD_ROUTES.settings);
  revalidatePath(DASHBOARD_ROUTES.overview);
  revalidatePath(DASHBOARD_ROUTES.repos);
  revalidatePath(DASHBOARD_ROUTES.pullRequest);
}

export async function saveReviewPreferences(input: {
  autoReviewEnabled: boolean;
  reviewSeverityThreshold: string;
  ignoredGlobPatterns: string;
}) {
  const userId = await requireUserId();

  if (!isReviewSeverityThreshold(input.reviewSeverityThreshold)) {
    return { ok: false as const, error: "Choose a valid severity threshold." };
  }

  const ignoredGlobPatterns = input.ignoredGlobPatterns.trim();

  if (ignoredGlobPatterns.length > 4000) {
    return { ok: false as const, error: "Ignored patterns are too long." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      autoReviewEnabled: input.autoReviewEnabled,
      reviewSeverityThreshold: input.reviewSeverityThreshold as ReviewSeverityThreshold,
      ignoredGlobPatterns,
    },
  });

  revalidateSettings();
  return { ok: true as const };
}

export async function purgePineconeVectors(confirmation: string) {
  const userId = await requireUserId();

  if (confirmation !== "PURGE") {
    return { ok: false as const, error: "Type PURGE to confirm." };
  }

  await purgeUserPineconeVectors(userId);
  revalidateSettings();
  return { ok: true as const };
}

export async function deleteWorkspaceData(confirmation: string) {
  const userId = await requireUserId();

  if (confirmation !== "DELETE") {
    return { ok: false as const, error: "Type DELETE to confirm." };
  }

  await deleteUserWorkspaceData(userId);
  revalidateSettings();
  return { ok: true as const };
}
