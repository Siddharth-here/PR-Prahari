"use client";

import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cancelSubscription } from "@/lib/billing";
import type { UsageSummary } from "../server/usage";
import type { BillingSettings } from "@/features/settings/types";
import { UpgradeButton } from "./upgrade-button";

type BillingSettingsCardProps = {
  billing: BillingSettings;
  usage: UsageSummary;
};

function formatBillingDate(value: string | null) {
  if (!value) {
    return null;
  }

  return format(new Date(value), "MMMM d, yyyy");
}

function CancelProDialog() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    setLoading(true);

    try {
      await cancelSubscription();
      toast.success("Subscription canceled. Pro access continues until the end date.");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not cancel subscription.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Cancel Pro</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel Pro subscription?</AlertDialogTitle>
          <AlertDialogDescription>
            Razorpay will stop the next renewal. Pro access stays available until
            the current billing period ends.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep Pro</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={loading}
          >
            {loading ? "Canceling…" : "Confirm cancel"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function BillingSettingsCard({
  billing,
  usage,
}: BillingSettingsCardProps) {
  const billingDate = formatBillingDate(billing.renewsAt);
  const isPro = billing.plan === "pro";
  const isCanceled = billing.status === "canceled";
  const isPending = billing.status === "pending";
  const isPastDue = billing.status === "halted" || billing.status === "past_due";
  const quotaPercent =
    usage.limit && usage.limit > 0
      ? Math.min(100, Math.round((usage.used / usage.limit) * 100))
      : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Billing & Razorpay Plan</CardTitle>
            <CardDescription>
              Free includes 5 AI reviews per month. Pro removes the monthly cap.
            </CardDescription>
          </div>
          <Badge variant={isPro ? "default" : "secondary"}>
            {isPro ? "Pro" : "Free"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPending ? (
          <Alert>
            <AlertTitle>Waiting for Razorpay confirmation</AlertTitle>
            <AlertDescription>
              Checkout finished, but the subscription webhook is still pending.
              Refresh this page in a moment if Pro does not activate.
            </AlertDescription>
          </Alert>
        ) : null}

        {isPastDue ? (
          <Alert variant="destructive">
            <AlertTitle>Payment past due</AlertTitle>
            <AlertDescription>
              Razorpay halted this subscription after a failed payment. Update
              the payment method in Razorpay or upgrade again to restore Pro.
            </AlertDescription>
          </Alert>
        ) : null}

        {isPro ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isCanceled ? "secondary" : "default"}>
                {isCanceled ? "Cancelled" : "Active"}
              </Badge>
              {billingDate ? (
                <p className="text-sm text-muted-foreground">
                  {isCanceled ? "Ends" : "Renews"} {billingDate}
                </p>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {usage.used} reviews used this month.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Monthly review quota</span>
              <span className="text-muted-foreground">
                {usage.used} / {usage.limit ?? 5}
              </span>
            </div>
            <Progress value={quotaPercent} />
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        {!isPro || isCanceled || isPastDue ? <UpgradeButton /> : null}
        {isPro && !isCanceled ? <CancelProDialog /> : null}
      </CardFooter>
    </Card>
  );
}
