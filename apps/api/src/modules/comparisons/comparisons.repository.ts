import { Injectable } from '@nestjs/common';
import type { ComparisonContent } from '@orbita/contracts';
import { PrismaService } from '../../database/prisma.service.js';

/** What identifies a saved comparison. It is shared by every user. */
export interface ComparisonKey {
  imageSetKey: string;
  promptVersion: string;
  model: string;
}

export type ComparisonRecord = ComparisonKey & { content: unknown; createdAt: Date };

@Injectable()
export class ComparisonsRepository {
  constructor(private readonly prisma: PrismaService) {}

  find(key: ComparisonKey): Promise<ComparisonRecord | null> {
    return this.prisma.comparison.findUnique({
      where: { imageSetKey_promptVersion_model: key },
    });
  }

  save(key: ComparisonKey, content: ComparisonContent): Promise<ComparisonRecord> {
    return this.prisma.comparison.upsert({
      where: { imageSetKey_promptVersion_model: key },
      create: { ...key, content },
      update: { content },
    });
  }
}
