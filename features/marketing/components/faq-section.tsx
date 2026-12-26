import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

const FAQS = [
  {
    id: "private-repos",
    question: "Can PR-Prahari review private repositories?",
    answer:
      "Yes. After you install the GitHub App, you choose which public and private repositories it can access. Reviews run only on those selected repositories. Code is read to prepare the pull request review and is not published outside GitHub and the review pipeline.",
  },
  {
    id: "repo-privacy",
    question: "Who can see my repository code?",
    answer:
      "Access stays limited to the GitHub App installation on your account or organization. Pull request events are accepted only when the webhook signature is valid. Review comments are posted back on the same pull request in GitHub.",
  },
  {
    id: "pinecone-storage",
    question: "What does PR-Prahari store in Pinecone?",
    answer:
      "Pinecone stores vector embeddings of code chunks, along with the chunk text and file path, so a review can retrieve nearby repository context. Each repository sync uses its own namespace, and each pull request uses a separate namespace so review data does not mix across repos or pull requests.",
  },
  {
    id: "pinecone-retention",
    question: "How long is Pinecone data retained?",
    answer:
      "Repository vectors stay in Pinecone for as long as that repository remains synced, so later reviews can reuse the indexed context. When you sync a repository again, the previous namespace is deleted and replaced with the new chunks. Pull request chunks stay in that pull request’s namespace after the review is posted.",
  },
  {
    id: "github-permissions",
    question: "Which GitHub App permissions does PR-Prahari need?",
    answer:
      "The app needs access to the repositories you select, including private repositories, plus repository metadata. It listens for pull request webhooks when a pull request is opened, synchronized, or reopened, and it posts AI-generated review comments on those pull requests.",
  },
  {
    id: "github-disconnect",
    question: "Can I disconnect the GitHub App later?",
    answer:
      "Yes. You can disconnect the installation from the dashboard, or uninstall the app from GitHub. After that, PR-Prahari no longer receives pull request events for that installation.",
  },
  {
    id: "razorpay-billing",
    question: "How does Razorpay billing work?",
    answer:
      "The Free plan includes up to 5 AI reviews per month. Pro is billed through Razorpay Checkout as a subscription. After payment, Razorpay sends a signed webhook that activates Pro on your account. You can cancel from settings; Pro stays available until the current billing period ends.",
  },
  {
    id: "razorpay-security",
    question: "How are Razorpay payment events verified?",
    answer:
      "Billing updates are applied only after the Razorpay webhook signature is checked with a timing-safe comparison. Unsigned or mismatched events are rejected, so plan changes cannot be triggered by an unverified request.",
  },
] as const;

export function FaqSection() {
  return (
    <section
      id="faq"
      className="scroll-mt-28 border-b border-border/60 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <Badge variant="secondary" className="mb-4">
            FAQ
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Questions, answered
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Clean, accessible answers on repo privacy, Pinecone data retention,
            GitHub App permissions, and Razorpay billing.
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          defaultValue="private-repos"
          className="mx-auto max-w-3xl rounded-2xl border-border/80 bg-card"
        >
          {FAQS.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger className="px-4 py-4 text-sm font-medium text-foreground hover:no-underline sm:px-5 sm:text-base">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="px-0 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">
          Still unsure about a plan or a permission?{" "}
          <a
            href="#contact"
            className="font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
          >
            Contact us
          </a>
          .
        </p>
      </div>
    </section>
  );
}
