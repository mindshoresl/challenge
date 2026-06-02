import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { env } from './env.js';

export const google = createGoogleGenerativeAI({ apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY });
export const openai = createOpenAI({ apiKey: env.OPENAI_API_KEY });

export const model = google('gemini-3-flash-preview');
