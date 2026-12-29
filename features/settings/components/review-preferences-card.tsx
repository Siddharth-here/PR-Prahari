"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveReviewPreferences } from "../actions/settings";
import {
  REVIEW_SEVERITY_OPTIONS,
  type ReviewPreferences,
  type ReviewSeverityThreshold,
} from "../lib/review-preferences";

type ReviewPreferencesCardProps = {
  preferences: ReviewPreferences;
};

export function ReviewPreferencesCard({
  preferences,
}: ReviewPreferencesCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [autoReviewEnabled, setAutoReviewEnabled] = useState(
    preferences.autoReviewEnabled
  );
  const [severity, setSeverity] = useState<ReviewSeverityThreshold>(
    preferences.reviewSeverityThreshold
  );
  const [ignoredGlobPatterns, setIgnoredGlobPatterns] = useState(
    preferences.ignoredGlobPatterns
  );

  function handleSave() {
    startTransition(async () => {
      const result = await saveReviewPreferences({
        autoReviewEnabled,
        reviewSeverityThreshold: severity,
        ignoredGlobPatterns,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Review preferences saved");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Review Rules</CardTitle>
        <CardDescription>
          Control when reviews start, which findings to keep, and which files to
          skip.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Label htmlFor="auto-review">Auto-review new PRs</Label>
            <p className="text-xs text-muted-foreground">
              Start a review when a pull request is opened or synchronized.
            </p>
          </div>
          <Switch
            id="auto-review"
            checked={autoReviewEnabled}
            onCheckedChange={setAutoReviewEnabled}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="severity-threshold">Minimum severity threshold</Label>
          <Select
            value={severity}
            onValueChange={(value) =>
              setSeverity(value as ReviewSeverityThreshold)
            }
          >
            <SelectTrigger id="severity-threshold" className="w-full">
              <SelectValue placeholder="Choose a threshold" />
            </SelectTrigger>
            <SelectContent>
              {REVIEW_SEVERITY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="ignored-globs">Ignored glob patterns</Label>
          <Textarea
            id="ignored-globs"
            value={ignoredGlobPatterns}
            onChange={(event) => setIgnoredGlobPatterns(event.target.value)}
            placeholder={"*.lock\ndist/**\nprisma/migrations/**"}
            rows={5}
          />
          <p className="text-xs text-muted-foreground">
            One pattern per line. Matching files are skipped during review.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving…" : "Save review rules"}
        </Button>
      </CardFooter>
    </Card>
  );
}
