/** `pnpm catalog:build`: writes the catalog of the repository. Needs a real AI provider. */
import { loadEnv } from '../../../config/env.js';
import { createAiProvider } from '../../ai/ai.module.js';
import { ImageLibrarySource } from '../../images/sources/image-library.source.js';
import { NasaHttpClient } from '../../images/sources/nasa-http.client.js';
import { buildCatalog, gatherImages } from '../catalog/build-catalog.js';
import { CATALOG_PATH, readCatalog, writeCatalog } from '../catalog/catalog-file.js';

const TARGET = 1500;

const ai = createAiProvider(loadEnv(process.env));

if (!ai.comparesMeaning) {
  console.error('Hace falta AI_PROVIDER=openai-compatible y su clave en .env.');
  process.exit(1);
}

const images = await gatherImages(new ImageLibrarySource(new NasaHttpClient()), TARGET);
const missing = await buildCatalog({
  images,
  previous: await readCatalog(CATALOG_PATH),
  ai,
  save: (entries) => writeCatalog(CATALOG_PATH, entries),
});

console.log(
  missing === 0
    ? `Catálogo completo: ${images.length} imágenes en ${CATALOG_PATH}`
    : `Quedan ${missing} sin calcular. Vuelve a ejecutar el comando para continuar.`,
);
process.exitCode = missing === 0 ? 0 : 1;
