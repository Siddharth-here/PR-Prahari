import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderGit2,
  GitPullRequest,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAuth } from "@/features/auth/actions";
import { getDashboardOverview } from "@/features/dashboard/lib/get-dashboard-overview";

function getStatusVariant(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "reviewed" || normalized === "synced" || normalized === "completed") {
    return "default" as const;
  }
  if (normalized === "failed" || normalized === "error") {
    return "destructive" as const;
  }
  return "secondary" as const;
}

export default async function DashboardPage() {
  const session = await requireAuth();
  const data = await getDashboardOverview(session.user.id);

  const quotaPercent = data.monthlyLimit
    ? Math.min(100, Math.round((data.monthlyReviewCount / data.monthlyLimit) * 100))
    : 0;

  const syncedReposCount = data.repos.filter(
    (r) => r.status.toLowerCase() === "synced"
  ).length;

  const failedReviewsCount = data.recentReviews.filter(
    (r) => r.status.toLowerCase() === "failed"
  ).length;

  const showSetupChecklist =
    data.repos.length === 0 || data.recentReviews.length === 0;

  return (
    <div className="flex-1 space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
            <Badge variant={data.plan === "Pro" ? "default" : "secondary"}>
              {data.plan} Plan
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor GitHub webhook deliveries, Pinecone vector syncs, and AI PR reviews.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/github">GitHub App</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/repos">
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
              Sync Repositories
            </Link>
          </Button>
        </div>
      </div>

      {/* Quota Warning Banner (Free Plan >= 80%) */}
      {data.monthlyLimit && quotaPercent >= 80 ? (
        <Alert variant={quotaPercent >= 100 ? "destructive" : "default"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>
            {quotaPercent >= 100
              ? "Monthly free review limit reached"
              : "Approaching monthly free review limit"}
          </AlertTitle>
          <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>
              You have used {data.monthlyReviewCount} of {data.monthlyLimit} AI PR
              reviews this month. Upgrade to Pro for unlimited reviews.
            </span>
            <Button asChild size="sm" variant="outline" className="shrink-0">
              <Link href="/dashboard/settings">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Upgrade to Pro
              </Link>
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Conditional Quick-Start Checklist */}
      {showSetupChecklist ? (
        <Card className="border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Finish setting up PR-Prahari</CardTitle>
            <CardDescription>
              Complete these steps to start receiving context-aware reviews on pull requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <Link
              href="/dashboard/github"
              className="flex items-start justify-between rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
            >
              <div>
                <p className="font-medium">1. Install GitHub App</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Authorize repo & PR webhooks
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>

            <Link
              href="/dashboard/repos"
              className="flex items-start justify-between rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
            >
              <div>
                <p className="font-medium">2. Sync a Repository</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {syncedReposCount > 0
                    ? `${syncedReposCount} repo indexed in Pinecone`
                    : "Index code chunks into Pinecone"}
                </p>
              </div>
              {syncedReposCount > 0 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
            </Link>

            <div className="flex items-start justify-between rounded-lg border p-3 text-sm">
              <div>
                <p className="font-medium">3. Open a Pull Request</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Inngest posts review automatically
                </p>
              </div>
              <GitPullRequest className="h-4 w-4 shrink-0 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Connected Repos
            </CardTitle>
            <FolderGit2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              <NumberTicker value={data.repos.length} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {syncedReposCount} synced in Pinecone
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reviews This Month
            </CardTitle>
            <GitPullRequest className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              <NumberTicker value={data.monthlyReviewCount} />
              {data.monthlyLimit ? (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {data.monthlyLimit}
                </span>
              ) : null}
            </div>
            {data.monthlyLimit ? (
              <Progress value={quotaPercent} className="mt-2 h-1.5" />
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">Unlimited Pro quota</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pipeline Status
            </CardTitle>
            <Activity
              className={`h-4 w-4 ${
                failedReviewsCount > 0 ? "text-destructive" : "text-emerald-500"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-bold">
              {failedReviewsCount > 0 ? (
                <>
                  <span>{failedReviewsCount} Failed</span>
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </>
              ) : (
                <>
                  <span>Healthy</span>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {failedReviewsCount > 0
                ? "Check recent PR runs below"
                : "GitHub webhooks & Inngest active"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recent Activity
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {data.recentReviews[0]
                ? data.recentReviews[0].createdAt.toISOString().slice(0, 10)
                : "—"}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Last pull request review date
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Recent PR Reviews + Repo Sync Snapshot */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Pull Request Reviews</CardTitle>
              <CardDescription>
                Latest automated reviews triggered by GitHub webhooks.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {data.recentReviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
                <GitPullRequest className="h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">No PR reviews yet</p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Connect a repository and open a pull request on GitHub to trigger your first AI review.
                </p>
                <Button asChild size="sm" className="mt-4">
                  <Link href="/dashboard/repos">Connect a Repository</Link>
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pull Request</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentReviews.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>
                        <div className="font-medium">
                          {review.repoFullName} #{review.prNumber}
                        </div>
                        <div className="line-clamp-1 text-xs text-muted-foreground">
                          {review.title}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(review.status)}>
                          {review.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {review.createdAt.toISOString().slice(0, 10)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Repository Sync</CardTitle>
              <CardDescription>Pinecone context status</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/repos">
                All <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.repos.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No repositories synced yet.
              </p>
            ) : (
              data.repos.map((repo) => (
                <div
                  key={repo.id}
                  className="flex items-center justify-between rounded-lg border p-3 text-sm"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium">{repo.repoFullName}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {repo.branch}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(repo.status)}>{repo.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const instant = false;