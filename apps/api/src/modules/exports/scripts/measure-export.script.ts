import { MAX_EXPORT_IMAGES } from '@orbita/contracts';
import { ImageDownloader } from '../../ai/image-downloader.js';
import { CATALOG_PATH, readCatalog } from '../../semantic-search/catalog/catalog-file.js';
import { renderPdf } from '../document/render-pdf.js';
import { downloadPictures } from '../download-pictures.js';
import { MAX_DESCRIPTION_LENGTH } from '../export-document.js';

/** Time and peak memory of the largest export, with real images of the catalog. */
const entries = (await readCatalog(CATALOG_PATH)).slice(0, MAX_EXPORT_IMAGES);
const downloader = new ImageDownloader();
const started = performance.now();

const pictures = await downloadPictures(
  entries.map((entry) => entry.image.mediumUrl),
  (url, signal) => downloader.download(url, signal),
  AbortSignal.timeout(60_000),
);
const downloaded = performance.now();

const content = await renderPdf({
  name: 'Medición',
  description: 'Exportación de prueba con el máximo de imágenes.',
  createdAt: new Date().toISOString(),
  imageCount: entries.length,
  sheets: entries.map(({ image }, index) => ({
    imageId: image.sourceId,
    title: image.title,
    facts: [{ label: 'Crédito', value: image.credit ?? 'NASA' }],
    description: image.description?.slice(0, MAX_DESCRIPTION_LENGTH) ?? null,
    note: null,
    ai: null,
    originalUrl: image.originalUrl,
    picture: pictures[index] ?? null,
  })),
});
const drawn = performance.now();

const seconds = (from: number, to: number) => ((to - from) / 1000).toFixed(1);
console.log(`Imágenes descargadas: ${pictures.filter(Boolean).length} de ${entries.length}`);
console.log(`Descarga: ${seconds(started, downloaded)} s`);
console.log(`Dibujo: ${seconds(downloaded, drawn)} s`);
console.log(`Tamaño del PDF: ${(content.length / 1024 / 1024).toFixed(1)} MB`);
// `maxRSS` comes in kilobytes.
console.log(`Memoria máxima: ${(process.resourceUsage().maxRSS / 1024).toFixed(0)} MB`);
