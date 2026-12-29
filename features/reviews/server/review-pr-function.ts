import { inngest } from "@/features/inngest/client";
import { prisma } from "@/lib/db";
import { chunkPrFiles } from "../utils/chunk-code";
import { getPullRequestFiles } from "./pr-files";
import { generateReview } from "./generate-review";
import { buildRepoNamespace } from "@/features/repo-sync/server/repo-sync";
import {
  buildPrNamespace,
  formatContextSnippets,
  saveChunksToPinecone,
  searchPrContextHits,
  uniqueContextSources,
} from "./vector";
import { postPrComment } from "./post-pr-comment";
import { getUserIdByInstallationId } from "@/features/github/server/installation";
import { matchesIgnoredGlob } from "@/features/settings/lib/glob";
import { parseIgnoredGlobPatterns } from "@/features/settings/lib/review-preferences";
import { getReviewPreferencesForUser } from "@/features/settings/server/get-settings";

export const reviewPullRequest = inngest.createFunction(
  {
    id: "review-pull-request",
    triggers: { event: "github/pr.received" },
    onFailure: async ({ event, error }) => {
      const pullRequestId = event.data.event.data.pullRequestId;

      if (!pullRequestId) {
        return;
      }

      await prisma.pullRequest.update({
        where: { id: pullRequestId },
        data: {
          status: "failed",
          failureReason: error.message,
        },
      });
    },
  },
  async ({ event, step }) => {
    const pullRequestId = event.data.pullRequestId;

    const pullRequest = await step.run("mark-processing", async () => {
      return prisma.pullRequest.update({
        where: { id: pullRequestId },
        data: {
          status: "processing",
          failureReason: null,
        },
      });
    });

    const reviewPreferences = await step.run("load-review-preferences", async () => {
      const userId = await getUserIdByInstallationId(pullRequest.installationId);

      if (!userId) {
        return {
          reviewSeverityThreshold: "all" as const,
          ignoredGlobPatterns: "",
        };
      }

      const preferences = await getReviewPreferencesForUser(userId);
      return {
        reviewSeverityThreshold: preferences.reviewSeverityThreshold,
        ignoredGlobPatterns: preferences.ignoredGlobPatterns,
      };
    });

    const chunks = await step.run("breakdown-code", async () => {
      const files = await getPullRequestFiles(
        pullRequest.installationId,
        pullRequest.repoFullName,
        pullRequest.prNumber
      );
      const ignoredPatterns = parseIgnoredGlobPatterns(
        reviewPreferences.ignoredGlobPatterns
      );
      const reviewableFiles = files.filter(
        (file) => !matchesIgnoredGlob(file.filePath, ignoredPatterns)
      );

      return chunkPrFiles(pullRequest.prNumber, reviewableFiles);
    });

    if (chunks.length === 0) {
      await step.run("mark-reviewed-no-code", async () => {
        await prisma.pullRequest.update({
          where: { id: pullRequestId },
          data: {
            status: "reviewed",
            reviewComment: "No reviewable code changes were found in this pull request.",
            reviewedAt: new Date(),
            contextSnippetCount: 0,
            contextSources: JSON.stringify([]),
            failureReason: null,
          },
        });
      });

      return { pullRequestId, status: "reviewed", reason: "no code to review" };
    }

    const namespace = buildPrNamespace(
      pullRequest.repoFullName,
      pullRequest.prNumber
    );

    await step.run("save-vectors-to-pinecone", async () => {
      await saveChunksToPinecone(namespace, chunks);
    });

    await step.sleep("wait-for-vectors-to-index", "10s");

    const repoContextHits = await step.run("search-repo-context", async () => {
      const repoSync = await prisma.repoSync.findUnique({
        where: { repoFullName: pullRequest.repoFullName },
      });

      if (!repoSync || repoSync.status !== "synced") {
        return [];
      }

      const repoNamespace = buildRepoNamespace(pullRequest.repoFullName);
      return searchPrContextHits(repoNamespace, pullRequest.title);
    });

    const reviewResult = await step.run("generate-ai-review", async () => {
      const prContextHits = await searchPrContextHits(
        namespace,
        pullRequest.title
      );

      const review = await generateReview({
        repoFullName: pullRequest.repoFullName,
        title: pullRequest.title,
        contextSnippets: formatContextSnippets(prContextHits),
        repoContextSnippets: formatContextSnippets(repoContextHits),
        severityThreshold: reviewPreferences.reviewSeverityThreshold,
      });

      return {
        review,
        contextSnippetCount: prContextHits.length + repoContextHits.length,
        contextSources: uniqueContextSources([
          ...prContextHits,
          ...repoContextHits,
        ]),
        contextGrounded: repoContextHits.length > 0,
      };
    });

    await step.run("post-pr-comment", async () => {
      await postPrComment(
        pullRequest.installationId,
        pullRequest.repoFullName,
        pullRequest.prNumber,
        reviewResult.review
      );
    });

    await step.run("mark-reviewed", async () => {
      await prisma.pullRequest.update({
        where: { id: pullRequestId },
        data: {
          status: "reviewed",
          reviewComment: reviewResult.review,
          reviewedAt: new Date(),
          failureReason: null,
          contextSnippetCount: reviewResult.contextSnippetCount,
          contextSources: JSON.stringify(reviewResult.contextSources),
        },
      });
    });

    return {
      pullRequestId,
      status: "reviewed",
      contextGrounded: reviewResult.contextGrounded,
    };
  }
);
