export default function LandingPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-4 pb-24 pt-8">
      <section id="hero" className="flex min-h-[60vh] flex-col justify-center gap-4">
        <p className="text-sm font-medium text-muted-foreground">PR-Prahari</p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Review pull requests with a clearer signal.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          Catch risk earlier, keep reviews focused, and ship with more confidence.
        </p>
      </section>

      <section id="features" className="scroll-mt-28 space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">Features</h2>
        <p className="max-w-2xl text-muted-foreground">
          Product capabilities for reviewing pull requests, surfacing issues, and
          keeping the team aligned.
        </p>
      </section>

      <section id="pricing" className="scroll-mt-28 space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">Pricing</h2>
        <p className="max-w-2xl text-muted-foreground">
          Simple plans that grow with your review workflow.
        </p>
      </section>

      <section id="about" className="scroll-mt-28 space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">About</h2>
        <p className="max-w-2xl text-muted-foreground">
          PR-Prahari helps teams review GitHub pull requests with more context
          and less noise.
        </p>
      </section>

      <section id="contact" className="scroll-mt-28 space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">Contact</h2>
        <p className="max-w-2xl text-muted-foreground">
          Questions about the product or a plan? Reach out and we will help.
        </p>
      </section>
    </div>
  );
}
