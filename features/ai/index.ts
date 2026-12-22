import { createOpenRouter } from '@openrouter/ai-sdk-provider';

const apiKey = process.env.OPENROUTER_API_KEY?.trim();

if (!apiKey) {
  throw new Error('Missing OPENROUTER_API_KEY environment variable');
}

export const openrouter = createOpenRouter({
  apiKey,
});