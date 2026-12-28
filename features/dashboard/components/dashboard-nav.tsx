"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GearIcon, LayoutIcon } from "@phosphor-icons/react";
import { FolderGit, GitPullRequest } from "lucide-react";

import {
  DASHBOARD_NAV_ITEMS,
  DASHBOARD_ROUTES,
  type DashboardRoute,
} from "@/features/dashboard/lib/routes";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { GitHubIcon } from "@/features/auth/components/github-sign-in-form";

const NAV_ICONS = {
  "layout-dashboard": LayoutIcon,
  "folder-git-2": FolderGit,
  "git-pull-request": GitPullRequest,
  github: GitHubIcon,
  settings: GearIcon,
} as const;

function isNavActive(pathname: string, href: DashboardRoute) {
  if (href === DASHBOARD_ROUTES.overview) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardNav() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Workspace</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.icon];
            const active = isNavActive(pathname, item.href);

            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={active}
                  tooltip={item.title}
                  className="h-10 md:h-9 group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (isMobile) {
                        setOpenMobile(false);
                      }
                    }}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      <Icon />
                    </span>
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
