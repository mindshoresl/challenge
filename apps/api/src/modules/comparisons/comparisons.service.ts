import { Injectable } from '@nestjs/common';
import type { Comparison, NasaImage } from '@orbita/contracts';
import { SingleFlight } from '../../common/async/single-flight.js';
import { AiProvider } from '../ai/ai-provider.js';
import { AiUsageLimiter } from '../ai/ai-usage-limiter.js';
import { ImagesService } from '../images/images.service.js';
import { buildExample, buildPrompt, imageLabel, PROMPT_VERSION } from './comparison.prompt.js';
import { comparisonSchemaFor } from './comparison.schema.js';
import { toPublicComparison } from './comparisons.mapper.js';
import { type ComparisonKey, ComparisonsRepository } from './comparisons.repository.js';
import { imageSetKey } from './image-set-key.js';

@Injectable()
export class ComparisonsService {
  private readonly flight = new SingleFlight<Comparison>();

  constructor(
    private readonly repository: ComparisonsRepository,
    private readonly images: ImagesService,
    private readonly ai: AiProvider,
    private readonly usage: AiUsageLimiter,
  ) {}

  /** Returns the saved analysis, or asks the provider once for all simultaneous requests. */
  async compare(userId: string, imageIds: string[]): Promise<Comparison> {
    // Sorted, so the prompt is also the same whatever the order of the request.
    const images = await Promise.all([...imageIds].sort().map((id) => this.images.getById(id)));
    const setKey = imageSetKey(imageIds);

    return this.flight.run(setKey, () => this.findOrCreate(userId, setKey, images));
  }

  private async findOrCreate(
    userId: string,
    setKey: string,
    images: NasaImage[],
  ): Promise<Comparison> {
    const key: ComparisonKey = {
      imageSetKey: setKey,
      promptVersion: PROMPT_VERSION,
      model: this.ai.model,
    };
    const saved = await this.repository.find(key);
    if (saved) return toPublicComparison(saved);

    this.usage.consume(userId);
    const content = await this.ai.generateObject({
      name: 'comparison',
      schema: comparisonSchemaFor(images.map((image) => image.id)),
      prompt: buildPrompt(images),
      images: images.map((image) => image.mediumUrl),
      imageLabels: images.map(imageLabel),
      example: buildExample(images),
    });

    return toPublicComparison(await this.repository.save(key, content));
  }
}
