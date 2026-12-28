"use client";

import {
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { UserMenu, type UserMenuUser } from "@/features/auth/components/user-menu";

type SidebarUserButtonProps = {
  user: UserMenuUser;
  plan?: string;
};

export function SidebarUserButton({ user, plan }: SidebarUserButtonProps) {
  const { isMobile, state } = useSidebar();
  const collapsed = !isMobile && state === "collapsed";

  return (
    <SidebarMenu className="group-data-[collapsible=icon]:items-center">
      <SidebarMenuItem>
        <UserMenu
          user={user}
          plan={plan}
          variant={collapsed ? "compact" : "profile"}
          className={
            collapsed
              ? "mx-auto"
              : "h-12 w-full justify-start gap-2 px-2"
          }
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
