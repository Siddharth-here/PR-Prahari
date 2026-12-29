import { UsageSummary } from "@/features/billing/server/usage";
import { UserSubscription } from "@/features/dashboard/lib/types";
import type { ReviewPreferences } from "../lib/review-preferences";

export type SettingsProfile = {
  name: string;
  email: string;
  image: string | null;
  memberSince: string;
};

export type BillingSettings = {
  plan: "free" | "pro";
  status: string | null;
  renewsAt: string | null;
};

export type UserSettings = {
  profile: SettingsProfile;
  subscription: UserSubscription;
  billing: BillingSettings;
  usage: UsageSummary;
  preferences: ReviewPreferences;
};
