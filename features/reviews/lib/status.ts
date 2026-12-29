export function isPendingReviewStatus(status: string) {
  return status === "pending" || status === "processing";
}

export function isFailedReviewStatus(status: string) {
  return status === "failed" || status === "rate_limited";
}

export function canRetryReview(status: string) {
  return (
    status === "reviewed" ||
    status === "failed" ||
    status === "rate_limited"
  );
}

export function getRetryLabel(status: string) {
  if (status === "reviewed") {
    return "Re-run review";
  }

  return "Retry review";
}

export function parseContextSources(value: string | null) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}
