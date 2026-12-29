export type PrReviewStatus =
  | "pending"
  | "processing"
  | "reviewed"
  | "rate_limited"
  | "failed";

export type PrReviewListItem = {
  id: string;
  repoFullName: string;
  prNumber: number;
  title: string;
  authorLogin: string | null;
  status: string;
  reviewComment: string | null;
  failureReason: string | null;
  contextSnippetCount: number;
  contextSources: string[];
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PrReviewSummary = {
  total: number;
  reviewed: number;
  failed: number;
  contextGrounded: number;
};
