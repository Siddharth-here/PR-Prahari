import { getUserInstallationId } from "@/features/github/server/installation";
import { buildRepoNamespace, deleteRepoNamespace } from "@/features/repo-sync/server/repo-sync";
import { buildPrNamespace } from "@/features/reviews/server/vector";
import { prisma } from "@/lib/db";

async function deleteNamespaceIfPresent(namespace: string) {
  try {
    await deleteRepoNamespace(namespace);
  } catch {
    // Pinecone may already have removed the namespace.
  }
}

export async function purgeUserPineconeVectors(userId: string) {
  const installationId = await getUserInstallationId(userId);

  if (!installationId) {
    return { repoCount: 0, pullRequestCount: 0 };
  }

  const [repos, pullRequests] = await Promise.all([
    prisma.repoSync.findMany({
      where: { installationId },
      select: { id: true, repoFullName: true },
    }),
    prisma.pullRequest.findMany({
      where: { installationId },
      select: { repoFullName: true, prNumber: true },
    }),
  ]);

  for (const repo of repos) {
    await deleteNamespaceIfPresent(buildRepoNamespace(repo.repoFullName));
  }

  for (const pullRequest of pullRequests) {
    await deleteNamespaceIfPresent(
      buildPrNamespace(pullRequest.repoFullName, pullRequest.prNumber)
    );
  }

  await prisma.repoSync.updateMany({
    where: { installationId },
    data: {
      status: "pending",
      chunkCount: 0,
      syncedAt: null,
    },
  });

  return {
    repoCount: repos.length,
    pullRequestCount: pullRequests.length,
  };
}

export async function deleteUserWorkspaceData(userId: string) {
  const installationId = await getUserInstallationId(userId);
  const purged = await purgeUserPineconeVectors(userId);

  if (!installationId) {
    return purged;
  }

  await prisma.$transaction([
    prisma.pullRequest.deleteMany({ where: { installationId } }),
    prisma.repoSync.deleteMany({ where: { installationId } }),
  ]);

  return purged;
}
