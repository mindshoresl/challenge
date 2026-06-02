import { createHash } from 'node:crypto';
import { generateText } from 'ai';
import { redis } from '../../../lib/redis.js';
import { model } from '../../../config/provider.js';
import type { SuggestTagsBody } from '../model/tagTypes.js';

const CACHE_TTL = 3600;

const SYSTEM_PROMPT =
  'Eres un asistente que sugiere etiquetas (tags) para imágenes astronómicas. Dado el título, descripción y palabras clave de una imagen, sugiere 5-10 tags relevantes en español. Las tags deben ser específicas: nombres de misiones, cuerpos celestes, términos científicos, lugares. Responde ÚNICAMENTE con un array JSON de strings, sin markdown, sin bloques de código, sin explicaciones. Ejemplo: ["Marte", "Curiosity", "NASA", "cráter", "exploración"]';

function buildUserPrompt(data: SuggestTagsBody): string {
  return [
    'Genera tags para esta imagen astronómica:',
    '',
    `Título: ${data.title}`,
    `Descripción: ${data.description || 'No disponible'}`,
    `Palabras clave: ${(data.keywords ?? []).join(', ') || 'No disponible'}`,
    `Centro: ${data.center || 'No disponible'}`,
    `Fotógrafo: ${data.photographer || 'No disponible'}`,
    `Ubicación: ${data.location || 'No disponible'}`,
    '',
    'Responde SOLO con un array JSON de strings.',
  ].join('\n');
}

function cacheKey(data: SuggestTagsBody): string {
  const hash = createHash('sha1').update(JSON.stringify(data)).digest('hex');
  return `tags:suggest:${hash}`;
}

export async function suggestTags(data: SuggestTagsBody): Promise<string[]> {
  const cached = await redis.get(cacheKey(data));
  if (cached) {
    try {
      return JSON.parse(cached) as string[];
    } catch {
      // ignore and regenerate
    }
  }

  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPT,
      prompt: buildUserPrompt(data),
    });

    const cleaned = text
      .replace(/```(?:json)?\s*/gi, '')
      .replace(/```/g, '')
      .trim();

    const tags = JSON.parse(cleaned) as string[];

    if (Array.isArray(tags) && tags.length > 0) {
      await redis.setex(cacheKey(data), CACHE_TTL, JSON.stringify(tags));
      return tags;
    }

    return [];
  } catch {
    return [];
  }
}
