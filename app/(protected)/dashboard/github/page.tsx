import type { Metadata } from "next";

import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import {
  GithubCallbackBanner,
  getGithubCallbackParams,
} from "@/features/github/components/github-callback-banner";
import { GithubConnectCard } from "@/features/github/components/github-connect-card";
import { GithubPermissionsCard } from "@/features/github/components/github-permissions-card";
import { GithubSetupAccordion } from "@/features/github/components/github-setup-accordion";
import { getInstallationStatus } from "@/features/github/server/installation";

export const metadata: Metadata = {
  title: "GitHub App · Dashboard",
};

export default async function DashboardGithubPage({
  searchParams,
}: {
  searchParams: Promise<{
    installed?: string | string[];
    setup_action?: string | string[];
    error?: string | string[];
  }>;
}) {
  const session = await requireAuth();
  const installation = await getInstallationStatus(session.user.id);
  const callback = getGithubCallbackParams(await searchParams);

  return (
    <>
      <DashboardHeader
        title="GitHub App"
        description="Install or disconnect the reviewer app on your GitHub account."
      />
      <div className="flex flex-1 flex-col gap-6 p-6">
        <GithubCallbackBanner
          installed={callback.installed}
          setupAction={callback.setupAction}
          error={callback.error}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <GithubConnectCard
            userId={session.user.id}
            installation={installation}
          />
          <GithubPermissionsCard />
        </div>
        <GithubSetupAccordion />
      </div>
    </>
  );
}

export const instant = false;
