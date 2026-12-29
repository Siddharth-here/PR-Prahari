export const REVIEW_SEVERITY_OPTIONS = [
  { value: "all", label: "All suggestions" },
  { value: "warnings", label: "Warnings & Critical" },
  { value: "critical", label: "Critical only" },
] as const;

export type ReviewSeverityThreshold =
  (typeof REVIEW_SEVERITY_OPTIONS)[number]["value"];

export type ReviewPreferences = {
  autoReviewEnabled: boolean;
  reviewSeverityThreshold: ReviewSeverityThreshold;
  ignoredGlobPatterns: string;
};

export const DEFAULT_REVIEW_PREFERENCES: ReviewPreferences = {
  autoReviewEnabled: true,
  reviewSeverityThreshold: "all",
  ignoredGlobPatterns: "*.lock\ndist/**\nprisma/migrations/**",
};

export function isReviewSeverityThreshold(
  value: string
): value is ReviewSeverityThreshold {
  return REVIEW_SEVERITY_OPTIONS.some((option) => option.value === value);
}

export function parseIgnoredGlobPatterns(value: string) {
  return value
    .split(/\r?\n/)
    .map((pattern) => pattern.trim())
    .filter(Boolean);
}
