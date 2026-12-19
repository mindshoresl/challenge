import type { ImagesRepository } from '../../images/images.repository.js';
import type { SemanticSearchRepository } from '../semantic-search.repository.js';
import { type CatalogEntry, decodeVector } from './catalog-file.js';

const BATCH_SIZE = 100;

/**
 * Loads the catalog of the repository into the database, without calling anyone. What is
 * already there with the same text and model is left alone. Returns how many it wrote.
 */
export async function loadCatalog(
  entries: CatalogEntry[],
  images: Pick<ImagesRepository, 'upsertImages'>,
  embeddings: Pick<SemanticSearchRepository, 'findIndexed' | 'save'>,
): Promise<number> {
  const indexed = new Map(
    (await embeddings.findIndexed()).map((row) => [`${row.source}:${row.sourceId}`, row]),
  );
  const pending = entries.filter((entry) => {
    const row = indexed.get(`${entry.image.source}:${entry.image.sourceId}`);
    return row?.model !== entry.model || row.contentHash !== entry.contentHash;
  });

  for (let start = 0; start < pending.length; start += BATCH_SIZE) {
    const batch = pending.slice(start, start + BATCH_SIZE);
    const ids = await images.upsertImages(batch.map((entry) => entry.image));

    await embeddings.save(
      batch.map((entry, index) => ({
        imageId: ids[index]!,
        vector: decodeVector(entry.vector),
        model: entry.model,
        contentHash: entry.contentHash,
      })),
    );
  }

  return pending.length;
}
