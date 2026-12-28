"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { DashboardNav } from "@/features/dashboard/components/dashboard-nav";
import { SidebarUserButton } from "@/features/dashboard/components/sidebar-user-button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { UserMenuUser } from "@/features/auth/components/user-menu";

type DashboardSidebarProps = {
  user: UserMenuUser;
  plan?: string;
};

function SidebarBorderToggle() {
  const { isMobile, state, toggleSidebar } = useSidebar();

  if (isMobile) {
    return null;
  }

  const collapsed = state === "collapsed";

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="absolute top-5 -right-3 z-30 hidden size-6 items-center justify-center rounded-full border border-sidebar-border bg-background text-foreground shadow-sm transition-colors hover:bg-muted md:flex"
    >
      {collapsed ? (
        <ChevronRight className="size-3.5" />
      ) : (
        <ChevronLeft className="size-3.5" />
      )}
    </button>
  );
}

export function DashboardSidebar({ user, plan = "Pro" }: DashboardSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="PR-Prahari"
              className="group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! "
            >
              <Link
                href={DASHBOARD_ROUTES.overview}
                onClick={() => {
                  if (isMobile) {
                    setOpenMobile(false);
                  }
                }}
              >
                <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sidebar">
                  <Image
                    src="/logo2.svg"
                    alt="PR-Prahari"
                    width={32}
                    height={32}
                    className="size-6 object-contain"
                  />
                </span>
                <span className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-mono">PR-Prahari</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <DashboardNav />
      </SidebarContent>

      <SidebarFooter className="group-data-[collapsible=icon]:items-center">
        <SidebarSeparator className="mx-0" />
        <SidebarUserButton user={user} plan={plan} />
      </SidebarFooter>

      <SidebarBorderToggle />
      <SidebarRail className="max-md:hidden" />
    </Sidebar>
  );
}
