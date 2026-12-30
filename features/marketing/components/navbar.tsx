"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { LogIn } from "lucide-react";

import PillNav from "@/components/magicui/PillNav";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { NAV_LINKS } from "@/features/marketing/data/landing-content";

const emptySubscribe = () => () => {};

export function Navbar() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const theme = mounted && resolvedTheme === "light" ? "light" : "dark";
  const isLight = theme === "light";

  return (
    <header className="sticky top-0 z-50 w-full px-3 py-3 sm:px-4 sm:py-4">
      <div className="mx-auto flex w-full max-w-5xl justify-center font-heading">
        <PillNav
          logo="/logo2.svg"
          logoAlt="PR-Prahari home"
          logoHref="/"
          items={[...NAV_LINKS]}
          activeHref=""
          linkComponent={Link}
          theme={theme}
          layout="split"
          size="md"
          surface="glass"
          itemStyle="plain"
          hoverEffect="fill"
          indicator="none"
          ariaLabel="Landing"
          className="max-w-full"
          actions={
            <ShimmerButton
              type="button"
              aria-label="Sign in"
              onClick={() => router.push(SIGN_IN_PATH)}
              shimmerColor={isLight ? "#ffffff" : "#f4f4f5"}
              background={isLight ? "rgba(24, 24, 27, 1)" : "rgba(9, 9, 11, 1)"}
              borderRadius="999px"
              className="h-11 min-w-[5.75rem] gap-2 px-3 py-0 text-xs font-heading sm:px-4 sm:text-sm"
            >
              <LogIn className="relative z-10 h-4 w-4" aria-hidden="true" />
              <span className="relative z-10 whitespace-nowrap">Sign in</span>
            </ShimmerButton>
          }
        />
      </div>
    </header>
  );
}
