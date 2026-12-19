import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import type { NewImage } from './sources/image-source.js';

export type ImageRecord = NewImage & { id: string };

export interface SearchCacheRecord {
  key: string;
  imageIds: string[];
  total: number;
  fetchedAt: Date;
  expiresAt: Date;
}

@Injectable()
export class ImagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Inserts or refreshes the images and returns their ids in the same order. */
  async upsertImages(images: NewImage[]): Promise<string[]> {
    const rows = await this.prisma.$transaction(
      images.map((image) =>
        this.prisma.image.upsert({
          where: { source_sourceId: { source: image.source, sourceId: image.sourceId } },
          create: image,
          update: image,
          select: { id: true },
        }),
      ),
    );

    return rows.map((row) => row.id);
  }

  async findByIds(ids: string[]): Promise<ImageRecord[]> {
    const rows = await this.prisma.image.findMany({ where: { id: { in: ids } } });
    const byId = new Map(rows.map((row) => [row.id, row as ImageRecord]));

    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  async findById(id: string): Promise<ImageRecord | null> {
    const row = await this.prisma.image.findUnique({ where: { id } });
    return row as ImageRecord | null;
  }

  findCache(key: string): Promise<SearchCacheRecord | null> {
    return this.prisma.searchCache.findUnique({ where: { key } });
  }

  async saveCache(entry: SearchCacheRecord): Promise<void> {
    await this.prisma.searchCache.upsert({
      where: { key: entry.key },
      create: entry,
      update: entry,
    });
  }

  async deleteCacheFetchedBefore(date: Date): Promise<void> {
    await this.prisma.searchCache.deleteMany({ where: { fetchedAt: { lt: date } } });
  }
}
