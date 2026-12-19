/**
 * `pnpm search:eval`: prints the five closest images of each query of the evaluation set,
 * without any threshold. Used to measure quality and to choose `MIN_SIMILARITY`.
 */
import { loadEnv } from '../../../config/env.js';
import { PrismaService } from '../../../database/prisma.service.js';
import { createAiProvider } from '../../ai/ai.module.js';
import { queryText } from '../embedding-text.js';
import { ABSURD_QUERIES, QUERIES } from '../evaluation-queries.js';
import { SemanticSearchRepository } from '../semantic-search.repository.js';
import { ImagesRepository } from '../../images/images.repository.js';

const TOP = 5;
const PAUSE_MS = 700;

const env = loadEnv(process.env);
const ai = createAiProvider(env);

if (!ai.comparesMeaning) {
  console.error('Hace falta AI_PROVIDER=openai-compatible y su clave en .env.');
  process.exit(1);
}

const prisma = new PrismaService(env);
const embeddings = new SemanticSearchRepository(prisma);
const images = new ImagesRepository(prisma);

async function evaluate(query: string, expected: string): Promise<void> {
  const [vector] = await ai.embed([queryText(query.toLowerCase())]);
  const { matches } = await embeddings.searchByVector({
    vector: vector!,
    model: ai.embeddingModel,
    minSimilarity: -1,
    limit: TOP,
    offset: 0,
  });
  const found = await images.findByIds(matches.map((match) => match.imageId));

  console.log(`\n"${query}" (se espera: ${expected})`);
  matches.forEach((match, index) => {
    console.log(`  ${match.similarity?.toFixed(3)}  ${found[index]?.title}`);
  });
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
}

try {
  console.log(`Catálogo: ${await embeddings.count(ai.embeddingModel)} imágenes`);
  for (const { query, expected } of QUERIES) await evaluate(query, expected);
  console.log('\n--- Consultas absurdas: el umbral debe dejarlas fuera ---');
  for (const query of ABSURD_QUERIES) await evaluate(query, 'nada');
} finally {
  await prisma.$disconnect();
}
