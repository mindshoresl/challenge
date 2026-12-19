import { Injectable } from '@nestjs/common';
import { MembershipRepository } from './membership.repository.js';

/**
 * Which collections of a user hold each image. It lives apart from the rest of collections
 * because `images` needs it, and `collections` needs `images`: this avoids the cycle.
 */
@Injectable()
export class MembershipService {
  constructor(private readonly repository: MembershipRepository) {}

  async annotate<T extends { id: string }>(
    userId: string,
    images: T[],
  ): Promise<(T & { collectionIds: string[] })[]> {
    const rows = await this.repository.find(
      userId,
      images.map((image) => image.id),
    );

    return images.map((image) => ({
      ...image,
      collectionIds: rows.filter((row) => row.imageId === image.id).map((row) => row.collectionId),
    }));
  }
}
