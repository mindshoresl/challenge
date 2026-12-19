import { loadEnv } from '../config/env.js';
import { ImagesRepository } from '../modules/images/images.repository.js';
import { CATALOG_PATH, readCatalog } from '../modules/semantic-search/catalog/catalog-file.js';
import { loadCatalog } from '../modules/semantic-search/catalog/load-catalog.js';
import { SemanticSearchRepository } from '../modules/semantic-search/semantic-search.repository.js';
import { PrismaService } from './prisma.service.js';

// The seed must be idempotent: use upsert, never a blind insert.
const env = loadEnv(process.env);
const prisma = new PrismaService(env);

try {
  await seedCatalog(prisma);
} finally {
  await prisma.$disconnect();
}

/** The images the semantic search can find, with their vectors already calculated. */
async function seedCatalog(prisma: PrismaService): Promise<void> {
  const entries = await readCatalog(CATALOG_PATH);
  if (entries.length === 0) {
    console.log('Seed: no hay catálogo para la búsqueda semántica.');
    return;
  }

  const written = await loadCatalog(
    entries,
    new ImagesRepository(prisma),
    new SemanticSearchRepository(prisma),
  );
  console.log(`Seed: catálogo de ${entries.length} imágenes (${written} escritas).`);
}
