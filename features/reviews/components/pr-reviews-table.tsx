"use client";

import { format } from "date-fns";
import { ExternalLink, MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isFailedReviewStatus } from "../lib/status";
import type { PrReviewListItem } from "../lib/types";

type PrReviewsTableProps = {
  reviews: PrReviewListItem[];
  onInspect: (review: PrReviewListItem) => void;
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

export function PrReviewsTable({ reviews, onInspect }: PrReviewsTableProps) {
  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center">
        <p className="text-sm font-medium">No pull request reviews to show</p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Open a pull request on a connected repository, or clear the current
          filters to see every review.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pull request</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reviews.map((review) => {
            const githubUrl = `https://github.com/${review.repoFullName}/pull/${review.prNumber}`;
            const date = review.reviewedAt ?? review.updatedAt;

            return (
              <TableRow key={review.id}>
                <TableCell className="max-w-[28rem] whitespace-normal">
                  <div className="font-medium">
                    {review.repoFullName} #{review.prNumber}
                  </div>
                  <div className="line-clamp-1 text-xs text-muted-foreground">
                    {review.title}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(review.status)}>
                    {review.status.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {format(new Date(date), "MMM d, yyyy")}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild variant="ghost" size="icon-sm">
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${review.repoFullName} #${review.prNumber} on GitHub`}
                      >
                        <ExternalLink />
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onInspect(review)}
                    >
                      Inspect
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="More review actions"
                        >
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onInspect(review)}>
                          Inspect review
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={githubUrl} target="_blank" rel="noreferrer">
                            Open on GitHub
                          </a>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
