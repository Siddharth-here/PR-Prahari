import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using PR-Prahari pull request reviews and billing.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Terms
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          PR-Prahari provides automated pull request review comments for
          repositories connected through the GitHub App. You are responsible
          for the repositories you install the app on and for reviewing any
          comments before merge.
        </p>
        <p>
          The Free plan includes up to 5 AI reviews per month. Pro is billed
          through Razorpay as a subscription. You can cancel from settings;
          Pro stays available until the current billing period ends.
        </p>
        <p>
          You can disconnect the GitHub App from the dashboard or uninstall it
          from GitHub at any time.
        </p>
      </div>
    </div>
  );
}
