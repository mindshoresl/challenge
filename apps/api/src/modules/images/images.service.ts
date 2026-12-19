import { Injectable } from '@nestjs/common';
import type {
  ImageFiltersResponse,
  ImageSearchQuery,
  ImageSearchResponse,
  NasaImage,
} from '@orbita/contracts';
import { SingleFlight } from '../../common/async/single-flight.js';
import { AppError } from '../../common/errors/app-error.js';
import { MembershipService } from '../collections/membership/membership.service.js';
import { buildFilters, MISSIONS } from './images.catalog.js';
import { toPublicImage } from './images.mapper.js';
import { type ImageRecord, ImagesRepository, type SearchCacheRecord } from './images.repository.js';
import { searchCacheKey } from './search-cache-key.js';
import { CuriositySource } from './sources/curiosity.source.js';
import { ImageLibrarySource } from './sources/image-library.source.js';
import type { ImageSource, NewImage } from './sources/image-source.js';
import { PerseveranceSource } from './sources/perseverance.source.js';

export type { ImageRecord };

const HOUR_MS = 60 * 60 * 1000;
const LIBRARY_TTL_MS = 24 * HOUR_MS;
const FEED_TTL_MS = HOUR_MS;
const STALE_LIMIT_MS = 7 * 24 * HOUR_MS;

@Injectable()
export class ImagesService {
  private readonly flight = new SingleFlight<SearchCacheRecord>();

  constructor(
    private readonly repository: ImagesRepository,
    private readonly library: ImageLibrarySource,
    private readonly curiosity: CuriositySource,
    private readonly perseverance: PerseveranceSource,
    private readonly membership: MembershipService,
  ) {}

  /** With a user, each image says which of their collections hold it. */
  async search(query: ImageSearchQuery, userId?: string): Promise<ImageSearchResponse> {
    const response = await this.searchShared(query);
    if (!userId) return response;

    return { ...response, items: await this.membership.annotate(userId, response.items) };
  }

  /** The part that is the same for everyone, and the only one that is cached. */
  private async searchShared(query: ImageSearchQuery): Promise<ImageSearchResponse> {
    this.assertKnownMission(query.mission);

    const key = searchCacheKey(query);
    const cached = await this.repository.findCache(key);
    if (cached && cached.expiresAt > new Date()) return this.respond(query, cached, false);

    try {
      const fresh = await this.flight.run(key, () => this.fetchAndStore(key, query));
      return await this.respond(query, fresh, false);
    } catch (error) {
      // An old answer is better than none when NASA is the one failing.
      if (cached && isSourceFailure(error)) return this.respond(query, cached, true);
      throw error;
    }
  }

  async getById(id: string, userId?: string): Promise<NasaImage> {
    const record = await this.repository.findById(id);
    if (!record) throw new AppError('NOT_FOUND', 'La imagen no existe');

    const image = toPublicImage(record);
    if (!userId) return image;

    const [annotated] = await this.membership.annotate(userId, [image]);
    return annotated ?? image;
  }

  /** In the order of the ids. With a user, annotated with their collections. */
  async findByIds(ids: string[], userId?: string): Promise<NasaImage[]> {
    const images = (await this.repository.findByIds(ids)).map(toPublicImage);
    return userId ? this.membership.annotate(userId, images) : images;
  }

  /** The public shape of an image another module has read. */
  present(record: ImageRecord): NasaImage {
    return toPublicImage(record);
  }

  getFilters(): ImageFiltersResponse {
    return buildFilters();
  }

  private assertKnownMission(id: string | undefined): void {
    if (id && !MISSIONS.some((mission) => mission.id === id)) {
      throw new AppError('VALIDATION_ERROR', 'La solicitud no es válida', [
        { path: 'mission', message: 'La misión no existe' },
      ]);
    }
  }

  private sourceFor(query: ImageSearchQuery): ImageSource {
    if (query.mode === 'library') return this.library;
    return query.rover === 'curiosity' ? this.curiosity : this.perseverance;
  }

  private async fetchAndStore(key: string, query: ImageSearchQuery): Promise<SearchCacheRecord> {
    const result = await this.sourceFor(query).search(query);
    const imageIds = await this.repository.upsertImages(withoutRepeated(result.items));

    const now = new Date();
    const ttl = query.mode === 'library' ? LIBRARY_TTL_MS : FEED_TTL_MS;
    const entry = {
      key,
      imageIds,
      total: result.total,
      fetchedAt: now,
      expiresAt: new Date(now.getTime() + ttl),
    };

    await this.repository.saveCache(entry);
    await this.repository.deleteCacheFetchedBefore(new Date(now.getTime() - STALE_LIMIT_MS));
    return entry;
  }

  private async respond(
    query: ImageSearchQuery,
    entry: SearchCacheRecord,
    stale: boolean,
  ): Promise<ImageSearchResponse> {
    const images = await this.repository.findByIds(entry.imageIds);

    return {
      items: images.map(toPublicImage),
      page: query.page,
      pageSize: query.pageSize,
      total: entry.total,
      stale,
    };
  }
}

function withoutRepeated(images: NewImage[]): NewImage[] {
  return [...new Map(images.map((image) => [image.sourceId, image])).values()];
}

function isSourceFailure(error: unknown): boolean {
  return (
    error instanceof AppError &&
    (error.code === 'NASA_UNAVAILABLE' || error.code === 'NASA_INVALID_RESPONSE')
  );
}
