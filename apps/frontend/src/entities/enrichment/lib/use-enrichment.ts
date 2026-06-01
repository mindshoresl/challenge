import { useReducer, useCallback, useRef } from 'react';
import { useAuthStore } from '@/entities/session/lib/auth-store';
import type { SearchItem } from '@/entities/search/types';
import type { EnrichedContent, EnrichStatus } from '../types';

interface EnrichState {
  received: string[];
  content: EnrichedContent | null;
  status: EnrichStatus;
}

type EnrichAction =
  | { type: 'reset' }
  | { type: 'chunk'; text: string }
  | { type: 'complete'; content: EnrichedContent }
  | { type: 'error' };

function enrichReducer(state: EnrichState, action: EnrichAction): EnrichState {
  switch (action.type) {
    case 'reset':
      return { received: [], content: null, status: 'loading' };
    case 'chunk':
      return { ...state, received: [...state.received, action.text], status: 'streaming' };
    case 'complete':
      return { ...state, content: action.content, status: 'complete' };
    case 'error':
      return { ...state, status: 'error' };
  }
}

const INITIAL: EnrichState = { received: [], content: null, status: 'idle' };

function buildBody(item: SearchItem) {
  return {
    nasaId: item.id,
    title: item.title,
    description: item.description,
    keywords: item.keywords,
    center: item.center,
    photographer: item.photographer,
    location: item.location,
  };
}

export function useEnrichment(initialContent?: EnrichedContent) {
  const [state, dispatch] = useReducer(
    enrichReducer,
    initialContent ? { received: [], content: initialContent, status: 'complete' } : INITIAL,
  );
  const controllerRef = useRef<AbortController | null>(null);

  const generate = useCallback(async (item: SearchItem) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    dispatch({ type: 'reset' });

    try {
      const token = useAuthStore.getState().accessToken;

      const res = await fetch('/api/enrich', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(buildBody(item)),
        signal: controller.signal,
      });

      if (!res.ok) {
        dispatch({ type: 'error' });
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;

          try {
            const event = JSON.parse(line.slice(6));

            if (event.type === 'chunk') {
              dispatch({ type: 'chunk', text: event.text });
            }

            if (event.type === 'complete') {
              dispatch({ type: 'complete', content: event.content });
            }

            if (event.type === 'error') {
              throw new Error(event.message || 'Error al generar contenido');
            }
          } catch {
            // skip malformed lines
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      dispatch({ type: 'error' });
    }
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  return { ...state, generate, cancel };
}
