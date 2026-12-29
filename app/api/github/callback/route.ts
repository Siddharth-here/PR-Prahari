import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { saveInstallation } from "@/features/github/server/installation";
import { getServerSession } from "@/features/auth/actions";
import { redirect } from "next/navigation";

function buildGithubDashboardUrl(params: Record<string, string>) {
  const url = new URL(DASHBOARD_ROUTES.github, "http://localhost");

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return `${url.pathname}${url.search}`;
}

function buildSignInCallbackUrl(
  installationId: string | null,
  setupAction: string | null
): string {
  const callback = new URL("/api/github/callback", "http://localhost");

  if (installationId) {
    callback.searchParams.set("installation_id", installationId);
  }

  if (setupAction) {
    callback.searchParams.set("setup_action", setupAction);
  }

  return `${callback.pathname}${callback.search}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");
  const session = await getServerSession();

  if (!session) {
    const callbackUrl = buildSignInCallbackUrl(installationId, setupAction);
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (setupAction === "request") {
    redirect(buildGithubDashboardUrl({ setup_action: "request" }));
  }

  if (!installationId) {
    redirect(
      buildGithubDashboardUrl({
        error: "GitHub did not return an installation id.",
      })
    );
  }

  try {
    await saveInstallation(session.user.id, Number(installationId));
  } catch {
    redirect(
      buildGithubDashboardUrl({
        error: "Could not save the GitHub App installation.",
      })
    );
  }

  redirect(buildGithubDashboardUrl({ installed: "true" }));
}
