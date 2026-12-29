"use client";

import { useTransition } from "react";
import { format } from "date-fns";
import { ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { retryPullRequestReview } from "../actions/retry-review";
import {
  canRetryReview,
  getRetryLabel,
  isFailedReviewStatus,
  isPendingReviewStatus,
} from "../lib/status";
import type { PrReviewListItem } from "../lib/types";

type PrReviewSheetProps = {
  review: PrReviewListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRetried: () => void;
};

function getStatusVariant(status: string) {
  if (status === "reviewed") {
    return "default" as const;
  }

  if (isFailedReviewStatus(status)) {
    return "destructive" as const;
  }

  return "secondary" as const;
}

export function PrReviewSheet({
  review,
  open,
  onOpenChange,
  onRetried,
}: PrReviewSheetProps) {
  const [isPending, startTransition] = useTransition();

  function handleRetry() {
    if (!review) {
      return;
    }

    startTransition(async () => {
      const result = await retryPullRequestReview(review.id);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Review queued");
      onRetried();
    });
  }

  const githubUrl = review
    ? `https://github.com/${review.repoFullName}/pull/${review.prNumber}`
    : "#";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 p-0 sm:max-w-xl data-[side=right]:sm:max-w-xl"
      >
        {review ? (
          <>
            <SheetHeader className="border-b pr-14">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="truncate">
                  {review.repoFullName} #{review.prNumber}
                </SheetTitle>
                <Badge variant={getStatusVariant(review.status)}>
                  {review.status.replace("_", " ")}
                </Badge>
              </div>
              <SheetDescription className="line-clamp-2">
                {review.title}
              </SheetDescription>
            </SheetHeader>

            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-5 p-6">
                <section className="space-y-2">
                  <h3 className="text-sm font-medium">AI summary</h3>
                  {review.reviewComment ? (
                    <pre className="whitespace-pre-wrap rounded-2xl bg-muted/60 p-4 font-sans text-sm leading-6">
                      {review.reviewComment}
                    </pre>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {isPendingReviewStatus(review.status)
                        ? "The review is still running. The AI summary will appear here when it finishes."
                        : "No AI summary is stored for this pull request yet."}
                    </p>
                  )}
                </section>

                <Separator />

                <section className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-medium">Pinecone context</h3>
                    <Badge variant="outline">
                      {review.contextSnippetCount} snippet
                      {review.contextSnippetCount === 1 ? "" : "s"}
                    </Badge>
                  </div>
                  {review.contextSources.length > 0 ? (
                    <ul className="space-y-1.5">
                      {review.contextSources.map((source) => (
                        <li
                          key={source}
                          className="truncate rounded-xl border px-3 py-2 font-mono text-xs"
                        >
                          {source}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {review.status === "reviewed"
                        ? "No Pinecone sources were recorded for this review."
                        : "Context sources appear after a completed review."}
                    </p>
                  )}
                </section>

                {review.failureReason || isFailedReviewStatus(review.status) ? (
                  <>
                    <Separator />
                    <section className="space-y-2">
                      <h3 className="text-sm font-medium">Failure reason</h3>
                      <p className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                        {review.failureReason ??
                          (review.status === "rate_limited"
                            ? "This review was skipped because the monthly free limit was reached."
                            : "The review failed without a stored error message.")}
                      </p>
                    </section>
                  </>
                ) : null}

                <Separator />

                <section className="grid gap-2 text-sm text-muted-foreground">
                  {review.authorLogin ? (
                    <p>Author: {review.authorLogin}</p>
                  ) : null}
                  <p>
                    Updated{" "}
                    {format(new Date(review.updatedAt), "MMM d, yyyy · h:mm a")}
                  </p>
                  {review.reviewedAt ? (
                    <p>
                      Reviewed{" "}
                      {format(
                        new Date(review.reviewedAt),
                        "MMM d, yyyy · h:mm a"
                      )}
                    </p>
                  ) : null}
                </section>
              </div>
            </ScrollArea>

            <SheetFooter className="border-t sm:flex-row sm:justify-between">
              <Button asChild variant="outline">
                <a href={githubUrl} target="_blank" rel="noreferrer">
                  <ExternalLink />
                  Open on GitHub
                </a>
              </Button>
              <Button
                onClick={handleRetry}
                disabled={
                  isPending ||
                  isPendingReviewStatus(review.status) ||
                  !canRetryReview(review.status)
                }
              >
                <RefreshCw className={isPending ? "animate-spin" : undefined} />
                {isPendingReviewStatus(review.status)
                  ? "Review in progress"
                  : getRetryLabel(review.status)}
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
