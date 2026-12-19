import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import type { ExhibitionContent } from './exhibition-content.js';

export interface ExhibitionRecord {
  slug: string;
  content: unknown;
  publishedAt: Date;
}

const FIELDS = { slug: true, content: true, publishedAt: true };

/** The methods of the owner filter by `userId` through the collection. */
@Injectable()
export class ExhibitionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findOwn(userId: string, collectionId: string): Promise<ExhibitionRecord | null> {
    return this.prisma.exhibition.findFirst({
      where: { collectionId, collection: { userId } },
      select: FIELDS,
    });
  }

  /** Creates it with `slug`, or replaces the content and keeps the address it already had. */
  publish(
    userId: string,
    collectionId: string,
    slug: string,
    content: ExhibitionContent,
  ): Promise<ExhibitionRecord | 'missing'> {
    return this.prisma.$transaction(async (tx) => {
      const own = await tx.collection.count({ where: { id: collectionId, userId } });
      if (own === 0) return 'missing';

      const publishedAt = new Date();
      return tx.exhibition.upsert({
        where: { collectionId },
        create: { collectionId, slug, content, publishedAt },
        update: { content, publishedAt },
        select: FIELDS,
      });
    });
  }

  async delete(userId: string, collectionId: string): Promise<boolean> {
    const { count } = await this.prisma.exhibition.deleteMany({
      where: { collectionId, collection: { userId } },
    });
    return count > 0;
  }

  /** Public: whoever has the address can read it. */
  findBySlug(slug: string): Promise<ExhibitionRecord | null> {
    return this.prisma.exhibition.findUnique({ where: { slug }, select: FIELDS });
  }
}
