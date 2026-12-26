import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How PR-Prahari handles repository data, Pinecone vectors, and billing records.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Privacy
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          PR-Prahari reviews pull requests on the GitHub repositories you
          select when you install the GitHub App. Access stays limited to that
          installation, including private repositories you choose to connect.
        </p>
        <p>
          Repository and pull request code chunks are stored as vectors in
          Pinecone so reviews can retrieve nearby context. Each repository and
          each pull request uses its own namespace. Re-syncing a repository
          replaces the previous repository vectors.
        </p>
        <p>
          Billing is handled by Razorpay. Plan changes are applied only after a
          signed Razorpay webhook is verified.
        </p>
      </div>
    </div>
  );
}
