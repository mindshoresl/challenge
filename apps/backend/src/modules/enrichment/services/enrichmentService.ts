import type { Response } from 'express';
import { streamText } from 'ai';
import pino from 'pino';
import { redis } from '../../../lib/redis.js';
import { model } from '../../../config/provider.js';
import type { EnrichBody, EnrichedContent, SseEvent } from '../model/enrichmentTypes.js';

const logger = pino({ name: 'enrichment' });

const CACHE_TTL = 86_400;

const SYSTEM_PROMPT =
  'Eres un astrónomo experto y divulgador científico. Genera contenido fascinante y preciso sobre imágenes astronómicas. Siempre respondes en español.';

function cacheKey(nasaId: string): string {
  return `enrich:${nasaId}`;
}

async function getCachedContent(nasaId: string): Promise<EnrichedContent | null> {
  const raw = await redis.get(cacheKey(nasaId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as EnrichedContent;
  } catch {
    return null;
  }
}

async function setCachedContent(nasaId: string, content: EnrichedContent): Promise<void> {
  await redis.setex(cacheKey(nasaId), CACHE_TTL, JSON.stringify(content));
}

function buildUserPrompt(data: EnrichBody): string {
  return [
    'Genera datos curiosos y contexto histórico sobre esta imagen astronómica:',
    '',
    `Título: ${data.title}`,
    `Descripción: ${data.description || 'No disponible'}`,
    `Palabras clave: ${(data.keywords ?? []).join(', ') || 'No disponible'}`,
    `Centro: ${data.center || 'No disponible'}`,
    `Fotógrafo: ${data.photographer || 'No disponible'}`,
    `Ubicación: ${data.location || 'No disponible'}`,
    '',
    'Responde ÚNICAMENTE con un objeto JSON válido (sin markdown, sin bloques de código) con esta estructura exacta:',
    '{',
    '  "funFacts": ["dato curioso 1", "dato curioso 2", "dato curioso 3"],',
    '  "historicalContext": "texto del contexto histórico aquí"',
    '}',
    '',
    'Los funFacts deben ser datos sorprendentes e interesantes. El historicalContext debe explicar el significado histórico o científico de la imagen.',
  ].join('\n');
}

function sendSse(res: Response, event: SseEvent): void {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

function parseContent(text: string): EnrichedContent | null {
  const cleaned = text
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);

    if (Array.isArray(parsed.funFacts) && typeof parsed.historicalContext === 'string') {
      return { funFacts: parsed.funFacts, historicalContext: parsed.historicalContext };
    }

    logger.warn({ text: cleaned.slice(0, 200) }, 'AI response missing required fields');
  } catch (error) {
    logger.warn({ error, text: cleaned.slice(0, 200) }, 'Failed to parse AI response as JSON');
  }

  return null;
}

function buildFallbackContent(rawText: string): EnrichedContent {
  return {
    funFacts: ['No se pudieron generar datos curiosos en este momento.'],
    historicalContext: rawText || 'No se pudo generar contexto histórico.',
  };
}

async function sendCachedResponse(
  res: Response,
  data: EnrichBody,
  content: EnrichedContent,
): Promise<void> {
  sendSse(res, { type: 'metadata', nasaId: data.nasaId, title: data.title });

  for (const fact of content.funFacts) {
    sendSse(res, { type: 'chunk', text: `🎯 ${fact}\n\n` });
  }

  sendSse(res, {
    type: 'chunk',
    text: `\n📜 **Contexto histórico:**\n${content.historicalContext}\n\n`,
  });

  sendSse(res, { type: 'complete', content });
}

export async function enrichStream(data: EnrichBody, res: Response): Promise<void> {
  const cached = await getCachedContent(data.nasaId);

  if (cached) {
    await sendCachedResponse(res, data, cached);
    res.end();
    return;
  }

  sendSse(res, { type: 'metadata', nasaId: data.nasaId, title: data.title });

  try {
    const { textStream } = streamText({
      model: model,
      system: SYSTEM_PROMPT,
      prompt: buildUserPrompt(data),
    });

    let fullText = '';

    for await (const chunk of textStream) {
      fullText += chunk;
      sendSse(res, { type: 'chunk', text: chunk });
    }

    const content = parseContent(fullText);

    if (content) {
      await setCachedContent(data.nasaId, content);
      sendSse(res, { type: 'complete', content });
    } else {
      sendSse(res, { type: 'complete', content: buildFallbackContent(fullText) });
    }
  } catch (error) {
    logger.error({ error }, 'AI enrichment failed');
    sendSse(res, { type: 'error', message: 'Error al generar contenido con IA' });
  }

  res.end();
}
