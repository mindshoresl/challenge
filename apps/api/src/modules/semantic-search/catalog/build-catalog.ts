import type { AiProvider } from '../../ai/ai-provider.js';
import type { ImageSource, NewImage } from '../../images/sources/image-source.js';
import { AppError } from '../../../common/errors/app-error.js';
import { contentHash, documentText } from '../embedding-text.js';
import { type CatalogEntry, encodeVector } from './catalog-file.js';

/** Varied on purpose, so very different descriptions find something. */
const TOPICS = [
  'mars sunset',
  'mars surface',
  'mars rover',
  'mars dunes',
  'moon surface',
  'apollo astronaut',
  'earth from space',
  'aurora',
  'hurricane',
  'earth at night',
  'nebula',
  'galaxy',
  'star cluster',
  'jupiter',
  'saturn rings',
  'sun solar flare',
  'comet asteroid',
  'eclipse',
  'spacewalk',
  'international space station',
  'astronaut crew portrait',
  'rocket launch',
  'space shuttle',
  'telescope',
  'spacecraft assembly clean room',
];

const PAGE_SIZE = 100;
const MAX_PAGES_PER_TOPIC = 4;
const MAX_DESCRIPTION_LENGTH = 2000;
const BATCH_SIZE = 20;
/** The free tier admits 30,000 tokens per minute: leave a margin. */
const TOKENS_PER_MINUTE = 25_000;
const MIN_PAUSE_MS = 700;
const QUOTA_PAUSE_MS = 60_000;
const QUOTA_RETRIES = 3;

/** Collects up to `target` images, the same share for each topic, without repeats. */
export async function gatherImages(source: ImageSource, target: number): Promise<NewImage[]> {
  const found = new Map<string, NewImage>();
  const perTopic = Math.ceil(target / TOPICS.length);

  for (const q of TOPICS) {
    let added = 0;

    for (let page = 1; page <= MAX_PAGES_PER_TOPIC && added < perTopic; page++) {
      const { items } = await source.search({ mode: 'library', q, page, pageSize: PAGE_SIZE });

      for (const image of items) {
        if (added >= perTopic || found.has(image.sourceId)) continue;

        const description = image.description?.slice(0, MAX_DESCRIPTION_LENGTH) ?? null;
        found.set(image.sourceId, { ...image, description });
        added++;
      }
      if (items.length < PAGE_SIZE) break;
    }
    console.log(`${q}: ${added}`);
  }

  return [...found.values()].slice(0, target);
}

export interface BuildOptions {
  images: NewImage[];
  /** What a previous run already calculated. */
  previous: CatalogEntry[];
  ai: AiProvider;
  /** Called after each batch, so an interrupted run keeps its work. */
  save: (entries: CatalogEntry[]) => Promise<void>;
  wait?: (ms: number) => Promise<unknown>;
}

/** Embeds what is new or changed. Returns how many images are still without a vector. */
export async function buildCatalog({
  images,
  previous,
  ai,
  save,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}: BuildOptions): Promise<number> {
  const before = new Map(previous.map((entry) => [entry.image.sourceId, entry]));
  const entries: CatalogEntry[] = [];
  const pending: { image: NewImage; text: string; hash: string }[] = [];

  for (const image of images) {
    const text = documentText(image);
    const hash = contentHash(text);
    const done = before.get(image.sourceId);

    if (done?.model === ai.embeddingModel && done.contentHash === hash) entries.push(done);
    else pending.push({ image, text, hash });
  }
  console.log(`Ya calculadas: ${entries.length}. Faltan: ${pending.length}.`);
  await save(entries);

  let batchSize = BATCH_SIZE;
  let quotaRetries = 0;

  while (pending.length > 0) {
    const batch = pending.slice(0, batchSize);
    const texts = batch.map((item) => item.text);
    let vectors: number[][];

    try {
      vectors = await ai.embed(texts);
    } catch (error) {
      const code = error instanceof AppError ? error.code : undefined;

      // Some endpoints answer a single vector for a list of texts.
      if (code === 'AI_INVALID_RESPONSE' && batchSize > 1) {
        console.log('El proveedor no admite lotes: se sigue con una imagen cada vez.');
        batchSize = 1;
        continue;
      }
      if (code === 'AI_QUOTA_EXCEEDED' && quotaRetries < QUOTA_RETRIES) {
        quotaRetries++;
        console.log('Cuota agotada: se espera un minuto.');
        await wait(QUOTA_PAUSE_MS);
        continue;
      }

      console.log(error instanceof Error ? error.message : error);
      break;
    }

    quotaRetries = 0;
    pending.splice(0, batch.length);
    batch.forEach((item, index) => {
      entries.push({
        image: item.image,
        model: ai.embeddingModel,
        contentHash: item.hash,
        vector: encodeVector(vectors[index]!),
      });
    });
    await save(entries);
    console.log(`Calculadas ${entries.length} de ${images.length}.`);

    if (pending.length > 0) {
      // About four characters per token.
      const tokens = texts.join('').length / 4;
      await wait(Math.max(MIN_PAUSE_MS, (tokens / TOKENS_PER_MINUTE) * 60_000));
    }
  }

  return pending.length;
}
