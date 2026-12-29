"use client";

import { BillingSettingsCard } from "@/features/billing/components/billing-settings-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UserSettings } from "../types";
import { DangerZoneCard } from "./danger-zone-card";
import { ProfileSettingsCard } from "./profile-settings-card";
import { ReviewPreferencesCard } from "./review-preferences-card";

type SettingsTabsProps = {
  settings: UserSettings;
};

export function SettingsTabs({ settings }: SettingsTabsProps) {
  return (
    <div className="flex flex-1 flex-col p-6">
      <Tabs defaultValue="general" className="w-full max-w-3xl">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing & Usage</TabsTrigger>
          <TabsTrigger value="reviews">AI Review Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-6">
          <ProfileSettingsCard profile={settings.profile} />
          <DangerZoneCard />
        </TabsContent>

        <TabsContent value="billing" className="mt-6">
          <BillingSettingsCard
            billing={settings.billing}
            usage={settings.usage}
          />
        </TabsContent>

        <TabsContent value="reviews" className="mt-6">
          <ReviewPreferencesCard preferences={settings.preferences} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
