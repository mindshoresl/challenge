import { Injectable } from '@nestjs/common';
import type { EnrichmentContent, ExportQuery } from '@orbita/contracts';
import { AppError } from '../../common/errors/app-error.js';
import { ImageDownloader } from '../ai/image-downloader.js';
import { CollectionsService } from '../collections/collections.service.js';
import { EnrichmentService } from '../enrichment/enrichment.service.js';
import { renderPdf } from './document/render-pdf.js';
import { downloadPictures } from './download-pictures.js';
import { buildExportDocument, exportedItems } from './export-document.js';
import { exportFilename } from './export-filename.js';
import { ExportLimiter } from './export-limiter.js';

/** Leaves room to draw within the 100 seconds allowed by the proxy in front. */
const DOWNLOAD_BUDGET_MS = 60_000;

export interface PdfExport {
  filename: string;
  content: Buffer;
}

@Injectable()
export class ExportsService {
  constructor(
    private readonly collections: CollectionsService,
    private readonly enrichment: EnrichmentService,
    private readonly downloader: ImageDownloader,
    private readonly limiter: ExportLimiter,
  ) {}

  /** `cancelled` aborts when the client gives up. Drawing, once started, is not interrupted. */
  async export(
    userId: string,
    collectionId: string,
    { includeNotes, includeAi }: ExportQuery,
    cancelled: AbortSignal,
  ): Promise<PdfExport> {
    // Fails with NOT_FOUND for another user's collection, before counting against the limit.
    const collection = await this.collections.getById(userId, collectionId, []);
    const release = this.limiter.start(userId);

    try {
      const images = exportedItems(collection).map((item) => item.image);
      const pictures = await downloadPictures(
        images.map((image) => image.mediumUrl),
        (url, signal) => this.downloader.download(url, signal),
        AbortSignal.any([cancelled, AbortSignal.timeout(DOWNLOAD_BUDGET_MS)]),
      );
      stopIfCancelled(cancelled);

      // Only what is already saved: exporting never calls the AI provider.
      const enrichments = includeAi
        ? await this.savedTexts(images.map((image) => image.id))
        : new Map<string, EnrichmentContent>();
      stopIfCancelled(cancelled);

      const content = await renderPdf(
        buildExportDocument({
          collection,
          enrichments,
          pictures,
          includeNotes,
          now: new Date(),
        }),
      );

      return { filename: exportFilename(collection.name), content };
    } finally {
      release();
    }
  }

  private async savedTexts(imageIds: string[]): Promise<Map<string, EnrichmentContent>> {
    const saved = await Promise.all(imageIds.map((id) => this.enrichment.findSaved(id)));

    return new Map(saved.flatMap((item) => (item ? [[item.imageId, item.content] as const] : [])));
  }
}

/** Nobody reads this answer. It is a client error, so it is not logged as a failure. */
function stopIfCancelled(signal: AbortSignal): void {
  if (signal.aborted) throw new AppError('CONFLICT', 'La exportación se canceló');
}
