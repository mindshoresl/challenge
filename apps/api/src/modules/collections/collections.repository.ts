import { Injectable } from '@nestjs/common';
import { Prisma } from '../../database/generated/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { isUniqueViolation } from '../../database/unique-violation.js';
import type { ImageRecord } from '../images/images.service.js';

export interface CollectionRecord {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CollectionSummaryRecord = CollectionRecord & {
  imageCount: number;
  thumbnails: string[];
};

export type CollectionDetailRecord = CollectionRecord & {
  imageCount: number;
  items: { image: ImageRecord; note: string; position: number; addedAt: Date }[];
};

export interface CollectionData {
  name: string;
  description: string;
}

export interface ItemChanges {
  note?: string;
  position?: number;
}

const THUMBNAILS = 4;

const SUMMARY = {
  _count: { select: { items: true } },
  items: {
    orderBy: { position: 'asc' },
    take: THUMBNAILS,
    select: { image: { select: { thumbUrl: true } } },
  },
} satisfies Prisma.CollectionInclude;

/**
 * Every method takes the owner and filters by it in the query itself. Changes to the images
 * of a collection start by updating its row, which also locks it: two simultaneous changes
 * run one after the other, so positions and limits stay correct.
 */
@Injectable()
export class CollectionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<CollectionSummaryRecord[]> {
    const rows = await this.prisma.collection.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      include: SUMMARY,
    });

    return rows.map(toSummary);
  }

  async findSummary(userId: string, id: string): Promise<CollectionSummaryRecord | null> {
    const row = await this.prisma.collection.findFirst({
      where: { id, userId },
      include: SUMMARY,
    });

    return row && toSummary(row);
  }

  async findDetail(
    userId: string,
    id: string,
    tagIds: string[],
  ): Promise<CollectionDetailRecord | null> {
    const row = await this.prisma.collection.findFirst({
      where: { id, userId },
      include: {
        _count: { select: { items: true } },
        items: {
          // One condition per tag, so an image needs all of them. Only the owner's tags count.
          where: {
            AND: tagIds.map((tagId) => ({ image: { tags: { some: { tagId, tag: { userId } } } } })),
          },
          orderBy: { position: 'asc' },
          include: { image: true },
        },
      },
    });
    if (!row) return null;

    const { _count, ...collection } = row;
    // The database keeps the rover as free text; the contract narrows it.
    return { ...collection, imageCount: _count.items } as CollectionDetailRecord;
  }

  async create(
    userId: string,
    data: CollectionData,
    max: number,
  ): Promise<{ id: string } | 'limit' | 'duplicate'> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Locks the user, so simultaneous requests cannot go over the limit.
        await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
        if ((await tx.collection.count({ where: { userId } })) >= max) return 'limit' as const;

        return tx.collection.create({ data: { ...data, userId }, select: { id: true } });
      });
    } catch (error) {
      if (isUniqueViolation(error)) return 'duplicate';
      throw error;
    }
  }

  async update(
    userId: string,
    id: string,
    data: Partial<CollectionData>,
  ): Promise<'ok' | 'missing' | 'duplicate'> {
    try {
      const { count } = await this.prisma.collection.updateMany({ where: { id, userId }, data });
      return count === 0 ? 'missing' : 'ok';
    } catch (error) {
      if (isUniqueViolation(error)) return 'duplicate';
      throw error;
    }
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.collection.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  addItem(
    userId: string,
    collectionId: string,
    imageId: string,
    max: number,
  ): Promise<'ok' | 'missing' | 'limit'> {
    return this.prisma.$transaction(async (tx) => {
      if (!(await lock(tx, userId, collectionId))) return 'missing';

      const key = { collectionId_imageId: { collectionId, imageId } };
      if (await tx.collectionItem.findUnique({ where: key })) return 'ok';

      const position = await tx.collectionItem.count({ where: { collectionId } });
      if (position >= max) return 'limit';

      await tx.collectionItem.create({ data: { collectionId, imageId, position } });
      return 'ok';
    });
  }

  removeItem(userId: string, collectionId: string, imageId: string): Promise<'ok' | 'missing'> {
    return this.prisma.$transaction(async (tx) => {
      if (!(await lock(tx, userId, collectionId))) return 'missing';

      const item = await tx.collectionItem.findUnique({
        where: { collectionId_imageId: { collectionId, imageId } },
      });
      if (!item) return 'ok';

      await tx.collectionItem.delete({
        where: { collectionId_imageId: { collectionId, imageId } },
      });
      await tx.collectionItem.updateMany({
        where: { collectionId, position: { gt: item.position } },
        data: { position: { decrement: 1 } },
      });
      return 'ok';
    });
  }

  updateItem(
    userId: string,
    collectionId: string,
    imageId: string,
    changes: ItemChanges,
  ): Promise<'ok' | 'missing' | 'missing-item'> {
    return this.prisma.$transaction(async (tx) => {
      if (!(await lock(tx, userId, collectionId))) return 'missing';

      const key = { collectionId_imageId: { collectionId, imageId } };
      const item = await tx.collectionItem.findUnique({ where: key });
      if (!item) return 'missing-item';

      let position = item.position;
      if (changes.position !== undefined) {
        const last = (await tx.collectionItem.count({ where: { collectionId } })) - 1;
        position = Math.min(changes.position, last);

        if (position < item.position) {
          await tx.collectionItem.updateMany({
            where: { collectionId, position: { gte: position, lt: item.position } },
            data: { position: { increment: 1 } },
          });
        } else if (position > item.position) {
          await tx.collectionItem.updateMany({
            where: { collectionId, position: { gt: item.position, lte: position } },
            data: { position: { decrement: 1 } },
          });
        }
      }

      await tx.collectionItem.update({ where: key, data: { note: changes.note, position } });
      return 'ok';
    });
  }
}

/** Touches the collection only if it belongs to the user. */
async function lock(tx: Prisma.TransactionClient, userId: string, id: string): Promise<boolean> {
  const { count } = await tx.collection.updateMany({
    where: { id, userId },
    data: { updatedAt: new Date() },
  });

  return count > 0;
}

function toSummary({
  _count,
  items,
  ...collection
}: Prisma.CollectionGetPayload<{ include: typeof SUMMARY }>): CollectionSummaryRecord {
  return {
    ...collection,
    imageCount: _count.items,
    thumbnails: items.map((item) => item.image.thumbUrl),
  };
}
