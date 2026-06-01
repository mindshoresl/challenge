export interface EnrichedContent {
  funFacts: string[];
  historicalContext: string;
}

export type SseEvent =
  | { type: 'metadata'; nasaId: string; title: string }
  | { type: 'chunk'; text: string }
  | { type: 'complete'; content: EnrichedContent }
  | { type: 'error'; message: string };

export type EnrichStatus = 'idle' | 'loading' | 'streaming' | 'complete' | 'error';
