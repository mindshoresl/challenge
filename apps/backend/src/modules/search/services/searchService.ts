import { createHash } from 'node:crypto';
import { generateText } from 'ai';
import { model } from '../../../config/provider.js';
import { redis } from '../../../lib/redis.js';
import type { SearchQuery, SearchItem, SearchResponse } from '../model/searchTypes.js';

const NASA_API = 'https://images-api.nasa.gov/search';
const SEMANTIC_CACHE_TTL = 3600;

interface SemanticParams {
  q?: string;
  media_type?: 'image' | 'video';
  year_start?: string;
  year_end?: string;
}

const SEMANTIC_SYSTEM = [
  'Eres un asistente que construye consultas óptimas para la API de NASA Image and Video Library.',
  '',
  'Reglas:',
  '- Genera máximo 3 términos en el campo "q"',
  '- Usa términos amplios que seguro existan en la NASA',
  '- No uses el campo "keywords" (la NASA lo interpreta como filtro exacto y mata resultados)',
  '- Los términos en "q" se buscan en título, descripción y keywords simultáneamente',
  '',
  'Parámetros disponibles:',
  '- q: texto de búsqueda (máximo 3 términos)',
  '- media_type: "image" | "video"',
  '- year_start: año inicial (YYYY)',
  '- year_end: año final (YYYY)',
  '',
  'Responde SOLO con JSON válido, sin markdown ni explicaciones:',
  '{"q":"términos","media_type":"image"}',
  '',
  'Ejemplos:',
  '"atardeceres en Marte" → {"q":"sunset Mars","media_type":"image"}',
  '"galaxias del Hubble" → {"q":"Hubble galaxy","media_type":"image"}',
  '"videos del Apollo 11" → {"q":"Apollo 11","media_type":"video"}',
  '"fotos del Perseverance en 2023" → {"q":"Perseverance","media_type":"image","year_start":"2023","year_end":"2023"}',
].join('\n');

function buildSemanticPrompt(query: string): string {
  return `Convierte esta descripción a parámetros de búsqueda NASA:\n"${query}"`;
}

async function generateSemanticParams(query: string): Promise<SemanticParams | null> {
  const cacheKey = `semantic:params:${createHash('sha1').update(query).digest('hex')}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached) as SemanticParams;
  }

  try {
    const { text } = await generateText({
      model,
      system: SEMANTIC_SYSTEM,
      prompt: buildSemanticPrompt(query),
    });

    const cleaned = text
      .replace(/```(?:json)?\s*/gi, '')
      .replace(/```/g, '')
      .trim();
    const parsed = JSON.parse(cleaned) as SemanticParams;

    if (parsed.q) {
      await redis.setex(cacheKey, SEMANTIC_CACHE_TTL, JSON.stringify(parsed));
      console.log('Semantic params:', JSON.stringify(parsed));
      return parsed;
    }

    console.log('Semantic: Gemini returned no valid params');
    return null;
  } catch (err) {
    console.error('Semantic: Gemini failed:', (err as Error).message);
    return null;
  }
}

function cacheKey(query: SearchQuery): string {
  const hash = createHash('sha1').update(JSON.stringify(query)).digest('hex');
  return `nasa:search:${hash}`;
}

function transformItem(raw: Record<string, unknown>): SearchItem | null {
  const data = (raw.data as Array<Record<string, unknown>> | undefined)?.[0];
  if (!data) return null;

  const thumbnail =
    (
      (raw.links as Array<Record<string, unknown>> | undefined)?.find(
        (l) => (l as Record<string, string>).rel === 'preview',
      ) as Record<string, string> | undefined
    )?.href ?? '';

  return {
    id: (data.nasa_id as string) ?? '',
    title: (data.title as string) ?? '',
    description: (data.description as string) ?? '',
    keywords: (data.keywords as string[]) ?? [],
    mediaType: (data.media_type as 'image' | 'video' | 'audio') ?? 'image',
    dateCreated: (data.date_created as string) ?? '',
    center: (data.center as string) ?? '',
    thumbnail,
    photographer: data.photographer as string | undefined,
    location: data.location as string | undefined,
    album: data.album as string | undefined,
    secondaryCreator: data.secondary_creator as string | undefined,
  };
}

export async function search(query: SearchQuery): Promise<SearchResponse> {
  const params = new URLSearchParams();
  params.set('q', query.q);

  if (query.semantic) {
    console.log('Semantic search for:', query.q);
    const sp = await generateSemanticParams(query.q);
    if (sp) {
      if (sp.q) params.set('q', sp.q);
      if (sp.media_type && !query.media_type) params.set('media_type', sp.media_type);
      if (sp.year_start && !query.year_start) params.set('year_start', sp.year_start);
      if (sp.year_end && !query.year_end) params.set('year_end', sp.year_end);
    } else {
      console.log('Semantic: falling back to original query');
    }
  }

  if (query.media_type) params.set('media_type', query.media_type);
  if (query.title) params.set('title', query.title);
  if (query.keywords) params.set('keywords', query.keywords);
  if (query.year_start) params.set('year_start', query.year_start);
  if (query.year_end) params.set('year_end', query.year_end);
  if (query.page) params.set('page', String(query.page));

  const cKey = cacheKey(query);

  const cached = await redis.get(cKey);
  if (cached) {
    return JSON.parse(cached) as SearchResponse;
  }

  const url = `${NASA_API}?${params.toString()}`;
  console.log('NASA URL:', url);

  const res = await fetch(url);

  if (!res.ok) {
    const errMsg = `NASA API responded with ${res.status}`;
    console.error('Search failed:', errMsg, url);
    throw new Error(errMsg);
  }

  const body = await res.json();

  const items: SearchItem[] = ((body.collection?.items as Array<Record<string, unknown>>) ?? [])
    .map(transformItem)
    .filter((item): item is SearchItem => item !== null);

  const result: SearchResponse = {
    items,
    totalHits: body.collection?.metadata?.total_hits ?? 0,
    page: query.page ?? 1,
  };

  await redis.setex(cKey, 300, JSON.stringify(result));
  return result;
}
