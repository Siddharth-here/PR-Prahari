import Link from "next/link";

import { Separator } from "@/components/ui/separator";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

const FOOTER_LINKS = [
  { label: "Dashboard", href: DASHBOARD_ROUTES.overview },
  { label: "GitHub App", href: DASHBOARD_ROUTES.github },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;

export function Footer() {
  return (
    <footer className="bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Separator />
        <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="font-heading text-sm font-medium text-foreground"
          >
            PR-Prahari
          </Link>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="pb-8 text-xs text-muted-foreground">
          © 2026 PR-Prahari. Automated AI guardrails for every pull request.
        </p>
      </div>
    </footer>
  );
}
