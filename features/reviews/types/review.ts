
export type PrFile = {
    filePath: string;
    patch: string;
};


export type CodeChunk = {
    id: string;
    filePath: string;
    text: string;
};

/**
 * Subset of the GitHub `pull_request` webhook payload we persist and review.
 *
 * @see features/github/server/webhook-handler.ts — parses and validates webhooks
 */
export type PullRequestWebhookPayload = {
    /** Webhook action, e.g. `opened`, `synchronize`, `reopened` */
    action: string;
    /** GitHub App installation that received the event */
    installation: { id: number };
    repository: { full_name: string };
    pull_request: {
        number: number;
        title: string;
        user: { login: string } | null;
        head: { sha: string };
        base: { ref: string };
    };
};