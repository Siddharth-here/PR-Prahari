import { AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

type GithubCallbackBannerProps = {
  installed?: string;
  setupAction?: string;
  error?: string;
};

function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function getGithubCallbackParams(searchParams: {
  installed?: string | string[];
  setup_action?: string | string[];
  error?: string | string[];
}) {
  return {
    installed: firstParam(searchParams.installed),
    setupAction: firstParam(searchParams.setup_action),
    error: firstParam(searchParams.error),
  };
}

export function GithubCallbackBanner({
  installed,
  setupAction,
  error,
}: GithubCallbackBannerProps) {
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>GitHub App setup failed</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (setupAction === "request") {
    return (
      <Alert>
        <ShieldAlert />
        <AlertTitle>Organization approval needed</AlertTitle>
        <AlertDescription>
          An organization admin must approve the PR-Prahari GitHub App before
          repositories from that organization can be reviewed.
        </AlertDescription>
      </Alert>
    );
  }

  if (installed === "true") {
    return (
      <Alert>
        <CheckCircle2 />
        <AlertTitle>GitHub App installed</AlertTitle>
        <AlertDescription>
          The reviewer app is connected. Sync repositories next so pull request
          reviews can use your codebase context.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
