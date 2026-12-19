import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';

export interface Membership {
  imageId: string;
  collectionId: string;
}

@Injectable()
export class MembershipRepository {
  constructor(private readonly prisma: PrismaService) {}

  find(userId: string, imageIds: string[]): Promise<Membership[]> {
    return this.prisma.collectionItem.findMany({
      where: { imageId: { in: imageIds }, collection: { userId } },
      select: { imageId: true, collectionId: true },
    });
  }
}
