import { format } from "date-fns";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getDisplayName, getInitials } from "@/features/auth/components/user-menu";
import type { SettingsProfile } from "../types";

type ProfileSettingsCardProps = {
  profile: SettingsProfile;
};

export function ProfileSettingsCard({ profile }: ProfileSettingsCardProps) {
  const displayName = getDisplayName(profile);
  const initials = getInitials(profile);
  const memberSince = format(new Date(profile.memberSince), "MMMM d, yyyy");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile & Account</CardTitle>
        <CardDescription>
          GitHub-linked identity from Better Auth. These fields stay read-only
          because OAuth manages them.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar size="lg">
            {profile.image ? (
              <AvatarImage src={profile.image} alt={displayName} />
            ) : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{displayName}</p>
            <p className="text-xs text-muted-foreground">{profile.email}</p>
            <p className="text-xs text-muted-foreground">
              Member since {memberSince}
            </p>
          </div>
        </div>
        <Separator />
        <div className="grid gap-4">
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="settings-name">Name</Label>
              <Badge variant="outline">Managed by GitHub</Badge>
            </div>
            <Input id="settings-name" defaultValue={profile.name} readOnly />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="settings-email">Email</Label>
              <Badge variant="outline">Managed by GitHub</Badge>
            </div>
            <Input
              id="settings-email"
              type="email"
              defaultValue={profile.email}
              readOnly
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground">
          Update your name, email, or avatar in GitHub account settings, then
          sign in again.
        </p>
      </CardFooter>
    </Card>
  );
}
