import { Injectable } from '@nestjs/common';
import type { TagOrigin } from '@orbita/contracts';
import { Prisma } from '../../database/generated/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { isUniqueViolation } from '../../database/unique-violation.js';

export interface TagRecord {
  id: string;
  name: string;
  count: number;
}

export interface ImageTagRecord {
  id: string;
  name: string;
  origin: TagOrigin;
}

export interface TagData {
  name: string;
  slug: string;
}

export type NewImageTag = TagData & { origin: TagOrigin };

const WITH_COUNT = {
  id: true,
  name: true,
  _count: { select: { images: true } },
} satisfies Prisma.TagSelect;

/** Every method takes the owner and filters by it in the query itself. */
@Injectable()
export class TagsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<TagRecord[]> {
    const rows = await this.prisma.tag.findMany({
      where: { userId },
      orderBy: { slug: 'asc' },
      select: WITH_COUNT,
    });

    return rows.map(toRecord);
  }

  async find(userId: string, id: string): Promise<TagRecord | null> {
    const row = await this.prisma.tag.findFirst({ where: { id, userId }, select: WITH_COUNT });

    return row && toRecord(row);
  }

  async listForImage(userId: string, imageId: string): Promise<ImageTagRecord[]> {
    const rows = await this.prisma.imageTag.findMany({
      where: { imageId, tag: { userId } },
      orderBy: { tag: { slug: 'asc' } },
      select: { origin: true, tag: { select: { id: true, name: true } } },
    });

    return rows.map(({ origin, tag }) => ({ id: tag.id, name: tag.name, origin }));
  }

  /**
   * Leaves the image with exactly these tags, creating the missing ones. A tag that already
   * exists keeps the name it was first written with.
   */
  async replaceForImage(userId: string, imageId: string, tags: NewImageTag[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Locks the user, so simultaneous requests cannot create the same tag twice.
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
      await tx.imageTag.deleteMany({ where: { imageId, tag: { userId } } });

      for (const { name, slug, origin } of tags) {
        const tag = await tx.tag.upsert({
          where: { userId_slug: { userId, slug } },
          create: { userId, name, slug },
          update: {},
          select: { id: true },
        });
        await tx.imageTag.create({ data: { tagId: tag.id, imageId, origin } });
      }
    });
  }

  async rename(userId: string, id: string, data: TagData): Promise<'ok' | 'missing' | 'duplicate'> {
    try {
      const { count } = await this.prisma.tag.updateMany({ where: { id, userId }, data });
      return count === 0 ? 'missing' : 'ok';
    } catch (error) {
      if (isUniqueViolation(error)) return 'duplicate';
      throw error;
    }
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.tag.deleteMany({ where: { id, userId } });
    return count > 0;
  }
}

function toRecord({
  id,
  name,
  _count,
}: Prisma.TagGetPayload<{ select: typeof WITH_COUNT }>): TagRecord {
  return { id, name, count: _count.images };
}
