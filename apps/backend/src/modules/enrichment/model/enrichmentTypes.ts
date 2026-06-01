import { z } from 'zod';

export const enrichBodySchema = z.object({
  nasaId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().default(''),
  keywords: z.array(z.string()).optional().default([]),
  center: z.string().optional().default(''),
  photographer: z.string().optional().default(''),
  location: z.string().optional().default(''),
});

export type EnrichBody = z.infer<typeof enrichBodySchema>;

export interface EnrichedContent {
  funFacts: string[];
  historicalContext: string;
}

export interface EnrichmentResult {
  nasaId: string;
  content: EnrichedContent;
  model: string;
  enrichedAt: string;
}

export type SseEvent =
  | { type: 'metadata'; nasaId: string; title: string }
  | { type: 'chunk'; text: string }
  | { type: 'complete'; content: EnrichedContent }
  | { type: 'error'; message: string };
