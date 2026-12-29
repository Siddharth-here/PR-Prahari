-- AlterTable
ALTER TABLE "pull_request" ADD COLUMN "failureReason" TEXT,
ADD COLUMN "contextSnippetCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "contextSources" TEXT;
