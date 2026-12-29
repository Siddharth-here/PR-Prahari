"use client";

import Link from "next/link";
import { GithubLogoIcon } from "@phosphor-icons/react";
import { ExternalLink, FolderGit2, Unplug } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import type { GithubInstallationStatus } from "@/features/dashboard/lib/types";
import { getGithubInstallUrl } from "@/features/github/utils/github-app";
import { disconnectGithubApp } from "../actions";

type GithubConnectCardProps = {
  userId: string;
  installation: GithubInstallationStatus;
};

function getConfigureUrl(
  installationId: number,
  accountLogin: string | null,
  accountType: string | null
) {
  if (accountType === "Organization" && accountLogin) {
    return `https://github.com/organizations/${accountLogin}/settings/installations/${installationId}`;
  }

  return `https://github.com/settings/installations/${installationId}`;
}

function getRepoAccessLabel(
  repositorySelection: GithubInstallationStatus["repositorySelection"]
) {
  if (repositorySelection === "all") {
    return "All repositories";
  }

  if (repositorySelection === "selected") {
    return "Selected repositories";
  }

  return "Repository access unavailable";
}

function DisconnectDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive">
          <Unplug />
          Disconnect
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect GitHub App?</AlertDialogTitle>
          <AlertDialogDescription>
            PR-Prahari will stop receiving pull request webhooks for this
            account until you install the app again. Existing review history
            stays in the dashboard.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={disconnectGithubApp}>
            <Button type="submit" variant="destructive">
              Disconnect GitHub App
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function GithubConnectCard({
  userId,
  installation,
}: GithubConnectCardProps) {
  const installUrl = getGithubInstallUrl(userId);

  if (!installation.connected || !installation.installationId) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>GitHub App</CardTitle>
              <CardDescription>
                Install the app to review pull requests on the repositories you
                choose.
              </CardDescription>
            </div>
            <Badge variant="secondary">Not connected</Badge>
          </div>
        </CardHeader>
        <CardFooter>
          <Button asChild>
            <a href={installUrl}>
              <GithubLogoIcon />
              Install GitHub App
            </a>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const accountLabel = installation.accountLogin
    ? `@${installation.accountLogin}`
    : "GitHub account";
  const avatarUrl = installation.accountLogin
    ? `https://github.com/${installation.accountLogin}.png`
    : undefined;
  const configureUrl = getConfigureUrl(
    installation.installationId,
    installation.accountLogin,
    installation.accountType
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={accountLabel} />
              ) : null}
              <AvatarFallback>
                {(installation.accountLogin ?? "GH").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{accountLabel}</CardTitle>
              <CardDescription>
                {installation.accountType ?? "GitHub"} installation
              </CardDescription>
            </div>
          </div>
          <Badge>Connected</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            Installation {installation.installationId}
          </Badge>
          <Badge variant="secondary">
            {getRepoAccessLabel(installation.repositorySelection)}
          </Badge>
        </div>
        <Separator />
        <p className="text-sm text-muted-foreground">
          Configure repository access on GitHub, then sync those repositories
          into Pinecone for context-aware reviews.
        </p>
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <a href={configureUrl} target="_blank" rel="noreferrer">
            <ExternalLink />
            Configure on GitHub
          </a>
        </Button>
        <Button asChild variant="outline">
          <Link href={DASHBOARD_ROUTES.repos}>
            <FolderGit2 />
            Sync Repositories
          </Link>
        </Button>
        <DisconnectDialog />
      </CardFooter>
    </Card>
  );
}
