-- AlterTable
ALTER TABLE "user" ADD COLUMN "autoReviewEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "reviewSeverityThreshold" TEXT NOT NULL DEFAULT 'all',
ADD COLUMN "ignoredGlobPatterns" TEXT;
