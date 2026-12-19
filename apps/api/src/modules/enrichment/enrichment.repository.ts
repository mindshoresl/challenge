import { Injectable } from '@nestjs/common';
import type { EnrichmentContent } from '@orbita/contracts';
import { PrismaService } from '../../database/prisma.service.js';

/** What identifies a saved result. It is shared by every user. */
export interface EnrichmentKey {
  imageId: string;
  locale: string;
  promptVersion: string;
  model: string;
}

export type EnrichmentRecord = EnrichmentKey & { content: unknown; createdAt: Date };

@Injectable()
export class EnrichmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  find(key: EnrichmentKey): Promise<EnrichmentRecord | null> {
    return this.prisma.imageEnrichment.findUnique({
      where: { imageId_locale_promptVersion_model: key },
    });
  }

  save(key: EnrichmentKey, content: EnrichmentContent): Promise<EnrichmentRecord> {
    return this.prisma.imageEnrichment.upsert({
      where: { imageId_locale_promptVersion_model: key },
      create: { ...key, content },
      update: { content },
    });
  }
}
