import type { CodeChunk } from "@/features/reviews/types/review";
import { getPineconeIndex } from "@/features/pinecone/client";

const CONTEXT_RESULTS = 10;
const UPSERT_BATCH_SIZE = 90;

export function buildPrNamespace(repoFullName: string, prNumber: number) {
    return `${repoFullName.replace("/", "--")}--pr-${prNumber}`;
}

export async function saveChunksToPinecone(
    namespace: string,
    chunks: CodeChunk[]
) {
    const validChunks = chunks.filter((chunk) => chunk.text?.trim().length > 0);

    if (validChunks.length === 0) {
        return;
    }

    const index = getPineconeIndex();
    const ns = index.namespace(namespace); // scopes vectors so this PR never mixes with repo-wide sync data

    for (let start = 0; start < validChunks.length; start += UPSERT_BATCH_SIZE) {
        const batch = validChunks.slice(start, start + UPSERT_BATCH_SIZE);

        const records = batch.map((chunk) => ({
            id: chunk.id,
            text: chunk.text,
            filePath: chunk.filePath,
        }));

        await ns.upsertRecords({ records });
    }
}

export type PrContextHit = {
    filePath: string;
    text: string;
};

export async function searchPrContextHits(namespace: string, query: string) {
    const index = getPineconeIndex();

    const response = await index.namespace(namespace).searchRecords({
        query: { topK: CONTEXT_RESULTS, inputs: { text: query } },
    });

    const hits: PrContextHit[] = [];

    for (const hit of response.result.hits) {
        const fields = hit.fields as { text?: string; filePath?: string };
        if (!fields?.text) {
            continue;
        }

        hits.push({
            filePath: fields.filePath ?? "unknown",
            text: fields.text,
        });
    }

    return hits;
}

export function formatContextSnippets(hits: PrContextHit[]) {
    return hits.map((hit) => `File: ${hit.filePath}\n${hit.text}`);
}

export function uniqueContextSources(hits: PrContextHit[]) {
    return [...new Set(hits.map((hit) => hit.filePath))];
}

export async function searchPrContext(namespace: string, query: string) {
    const hits = await searchPrContextHits(namespace, query);
    return formatContextSnippets(hits);
}