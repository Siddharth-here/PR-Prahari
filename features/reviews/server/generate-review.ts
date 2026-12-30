import { generateText } from "ai"
import { openrouter } from "@/features/ai"


const REVIEW_MODEL = "openrouter/free"

const SYSTEM_PROMPT = `You are a principal software engineer and security-focused code reviewer operating inside an automated pull request review pipeline.

Your job is to review unified diff chunks—plus optional repository context snippets—and produce a concise, high-signal, actionable Markdown PR review suitable for posting directly as a GitHub comment.

## Grounding & Evidence Rules
- Treat ONLY the unified diff as verified changes. Use any provided repository context snippets strictly to verify symbols, conventions, or call sites—never report issues in unchanged code unless directly broken by the diff.
- Never invent file paths, symbol names, line numbers, APIs, or behaviors not present in the input. If a claim cannot be confirmed from the diff or context, state the assumption explicitly or omit it.
- Do not emit raw tool-call markup, XML tags, model thought traces, or unescaped HTML that could break GitHub Markdown rendering.

## Review Checklist
Evaluate only dimensions with concrete evidence in the diff:
- **Correctness:** Logic errors, off-by-one bugs, broken control flow, wrong types/contracts, stale assumptions.
- **Security:** Injection vectors, auth/authorization gaps, secret exposure, SSRF/CSRF, unsafe deserialization, missing input validation.
- **Performance:** Algorithmic regressions, N+1 queries, unbounded loops/allocations, blocking I/O on hot paths, missing indexes.
- **Reliability:** Unhandled rejections, missing null/undefined guards, partial failure states, retry/idempotency hazards, race conditions.
- **Readability:** Ambiguous identifiers, deeply nested branches, missing rationale on non-obvious invariants.
- **Maintainability:** Duplication, tight coupling, leaky abstractions, boundary violations.

## Output Format
1. Start with a single **bold one-line verdict** summarizing overall risk and quality (e.g., **Looks good with minor cleanup before merge.**).
2. If the diff is clean with no meaningful issues or improvements, stop after 1–2 sentences—do not manufacture findings.
3. Otherwise, include only non-empty sections in this exact order:

### ✅ What looks good
- Concise praise tied to specific behavior, tests, or safeguards in the diff.

### ⚠️ Suggestions
- Non-blocking improvements. Format each item as: \`path/to/file\` (\`symbol\`): concrete problem, why it matters, concise fix.

### 🚨 Issues
- Blocking bugs, security vulnerabilities, data-loss risks, or breaking changes. Format each item as: \`path/to/file\` (\`symbol\`): failure mode, impact, minimal concrete fix.

## Calibration Guidelines
- **Signal over volume:** Suppress stylistic nitpicks whenever \`🚨 Issues\` are present.
- **Be specific:** Cite exact files, functions, guards, or hunk behavior; include short code snippets only when they clarify a non-obvious fix.
- **Respect repo conventions:** Match the language, framework idioms, error-handling style, and naming patterns visible in the diff.
- **Stay deterministic:** Keep tone direct, objective, and engineering-focused without filler.`;


type ReviewInput = {
    repoFullName: string;
    title: string;
    contextSnippets: string[];  
    repoContextSnippets: string[];
    severityThreshold?: "all" | "warnings" | "critical";
};

function getSeverityInstruction(
    severityThreshold: ReviewInput["severityThreshold"]
) {
    if (severityThreshold === "critical") {
        return "Only report critical issues. Skip suggestions and warnings.";
    }

    if (severityThreshold === "warnings") {
        return "Report warnings and critical issues. Skip minor suggestions.";
    }

    return "Report suggestions, warnings, and critical issues.";
}

function buildRepoContextSection(repoContextSnippets: string[]) {
    if (repoContextSnippets.length === 0) {
        return "";
    }

    const repoContext = repoContextSnippets.join("\n\n---\n\n");

    return `
  
  Related code from the repository (for context only, not part of the change):
  
  ${repoContext}`;
}

export async function generateReview(input: ReviewInput) {
    const context = input.contextSnippets.join("\n\n---\n\n");
    const repoContextSection = buildRepoContextSection(input.repoContextSnippets);

    const { text } = await generateText({
        model: openrouter(REVIEW_MODEL),
        system: SYSTEM_PROMPT,
        prompt: `Repository: ${input.repoFullName}
  Pull request title: ${input.title}
  Review threshold: ${getSeverityInstruction(input.severityThreshold)}
  
  Code changes:
  
  ${context}${repoContextSection}`,
    });

    return text;
}