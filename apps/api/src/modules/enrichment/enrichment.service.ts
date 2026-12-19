import { Injectable } from '@nestjs/common';
import { enrichmentContentSchema, type ImageEnrichment, type NasaImage } from '@orbita/contracts';
import { SingleFlight } from '../../common/async/single-flight.js';
import { AppError } from '../../common/errors/app-error.js';
import { AiProvider } from '../ai/ai-provider.js';
import { AiUsageLimiter } from '../ai/ai-usage-limiter.js';
import { ImagesService } from '../images/images.service.js';
import { toPublicEnrichment } from './enrichment.mapper.js';
import { buildExample, buildPrompt, PROMPT_VERSION } from './enrichment.prompt.js';
import { type EnrichmentKey, EnrichmentRepository } from './enrichment.repository.js';

const LOCALE = 'es';

@Injectable()
export class EnrichmentService {
  private readonly flight = new SingleFlight<ImageEnrichment>();

  constructor(
    private readonly repository: EnrichmentRepository,
    private readonly images: ImagesService,
    private readonly ai: AiProvider,
    private readonly usage: AiUsageLimiter,
  ) {}

  async find(imageId: string): Promise<ImageEnrichment> {
    await this.images.getById(imageId);

    const saved = await this.findSaved(imageId);
    if (!saved) throw new AppError('NOT_FOUND', 'Todavía no hay contexto para esta imagen');

    return saved;
  }

  /** What is already generated, without ever calling the provider. */
  async findSaved(imageId: string): Promise<ImageEnrichment | null> {
    const saved = await this.repository.find(this.keyFor(imageId));

    return saved && toPublicEnrichment(saved);
  }

  /**
   * Returns the saved result, or asks the provider once for all simultaneous requests. The
   * requester is a user id, or the address of someone without a session.
   */
  async generate(requester: string, imageId: string): Promise<ImageEnrichment> {
    const image = await this.images.getById(imageId);

    return this.flight.run(imageId, () => this.findOrCreate(requester, image));
  }

  private async findOrCreate(requester: string, image: NasaImage): Promise<ImageEnrichment> {
    const key = this.keyFor(image.id);
    const saved = await this.repository.find(key);
    if (saved) return toPublicEnrichment(saved);

    this.usage.consume(requester);
    const content = await this.ai.generateObject({
      name: 'enrichment',
      schema: enrichmentContentSchema,
      prompt: buildPrompt(image),
      images: [image.mediumUrl],
      example: buildExample(image),
    });

    return toPublicEnrichment(await this.repository.save(key, content));
  }

  private keyFor(imageId: string): EnrichmentKey {
    return { imageId, locale: LOCALE, promptVersion: PROMPT_VERSION, model: this.ai.model };
  }
}
