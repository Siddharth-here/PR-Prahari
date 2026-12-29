import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { SettingsTabs } from "@/features/settings/components/settings-tabs";
import { getUserSettings } from "@/features/settings/server/get-settings";

export default async function DashboardSettingsPage() {
  const session = await requireAuth();
  const settings = await getUserSettings(session.user.id);

  return (
    <>
      <DashboardHeader
        title="Settings"
        description="Manage your profile, billing, and AI review rules."
      />
      <SettingsTabs settings={settings} />
    </>
  );
}

export const instant = false;
