"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderGit2 } from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { isFailedReviewStatus, isPendingReviewStatus } from "../lib/status";
import type { PrReviewListItem, PrReviewSummary } from "../lib/types";
import { PrReviewSheet } from "./pr-review-sheet";
import { PrReviewsTable } from "./pr-reviews-table";

type StatusFilter = "all" | "reviewed" | "pending" | "failed";

type PrReviewsDashboardProps = {
  reviews: PrReviewListItem[];
  summary: PrReviewSummary;
  repositories: string[];
};

const SUMMARY_CARDS = [
  { key: "total", label: "Total Reviews" },
  { key: "reviewed", label: "Reviewed" },
  { key: "failed", label: "Failed / Needs Retry" },
  { key: "contextGrounded", label: "Context-Grounded Reviews" },
] as const;

export function PrReviewsDashboard({
  reviews,
  summary,
  repositories,
}: PrReviewsDashboardProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [repository, setRepository] = useState("all");
  const [prQuery, setPrQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const hasInFlightReview = reviews.some((review) =>
    isPendingReviewStatus(review.status)
  );

  useEffect(() => {
    if (!hasInFlightReview) {
      return;
    }

    const interval = window.setInterval(() => {
      router.refresh();
    }, 3000);

    return () => window.clearInterval(interval);
  }, [hasInFlightReview, router]);

  const visibleReviews = useMemo(() => {
    const query = prQuery.trim().replace(/^#/, "");

    return reviews.filter((review) => {
      if (statusFilter === "reviewed" && review.status !== "reviewed") {
        return false;
      }

      if (statusFilter === "pending" && !isPendingReviewStatus(review.status)) {
        return false;
      }

      if (statusFilter === "failed" && !isFailedReviewStatus(review.status)) {
        return false;
      }

      if (repository !== "all" && review.repoFullName !== repository) {
        return false;
      }

      if (query && !String(review.prNumber).includes(query)) {
        return false;
      }

      return true;
    });
  }, [reviews, statusFilter, repository, prQuery]);

  const selectedReview =
    reviews.find((review) => review.id === selectedId) ?? null;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Tabs
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as StatusFilter)}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="failed">Failed</TabsTrigger>
            </TabsList>
          </Tabs>

          <Select value={repository} onValueChange={setRepository}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="All repositories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All repositories</SelectItem>
              {repositories.map((repo) => (
                <SelectItem key={repo} value={repo}>
                  {repo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={prQuery}
            onChange={(event) => setPrQuery(event.target.value)}
            inputMode="numeric"
            placeholder="Filter by PR number"
            className="sm:w-44"
          />
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={DASHBOARD_ROUTES.repos}>
            <FolderGit2 />
            Repositories
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <Card key={card.key} size="sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold tabular-nums">
                <NumberTicker value={summary[card.key]} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PrReviewsTable
        reviews={visibleReviews}
        onInspect={(review) => setSelectedId(review.id)}
      />

      <PrReviewSheet
        review={selectedReview}
        open={selectedReview !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
        onRetried={() => router.refresh()}
      />
    </div>
  );
}
