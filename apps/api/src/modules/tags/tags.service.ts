import { Injectable } from '@nestjs/common';
import {
  type ImageTagsResponse,
  type PutImageTagsRequest,
  type Tag,
  type TagListResponse,
  type TagSuggestionsResponse,
  tagSlug,
} from '@orbita/contracts';
import { AppError } from '../../common/errors/app-error.js';
import { AiProvider } from '../ai/ai-provider.js';
import { AiUsageLimiter } from '../ai/ai-usage-limiter.js';
import { ImagesService } from '../images/images.service.js';
import {
  buildExample,
  buildPrompt,
  pickSuggestions,
  tagSuggestionSchema,
} from './tag-suggestions.js';
import { toPublicImageTag, toPublicTag } from './tags.mapper.js';
import { TagsRepository } from './tags.repository.js';

@Injectable()
export class TagsService {
  constructor(
    private readonly repository: TagsRepository,
    private readonly images: ImagesService,
    private readonly ai: AiProvider,
    private readonly usage: AiUsageLimiter,
  ) {}

  /** All of them in one page: autocomplete and filters need the whole list. */
  async list(userId: string): Promise<TagListResponse> {
    const items = (await this.repository.list(userId)).map(toPublicTag);

    return { items, page: 1, pageSize: items.length, total: items.length };
  }

  async listForImage(userId: string, imageId: string): Promise<ImageTagsResponse> {
    await this.images.getById(imageId);

    const tags = await this.repository.listForImage(userId, imageId);
    return { items: tags.map(toPublicImageTag) };
  }

  async replaceForImage(
    userId: string,
    imageId: string,
    { tags }: PutImageTagsRequest,
  ): Promise<ImageTagsResponse> {
    await this.images.getById(imageId);

    const unique = new Map<string, PutImageTagsRequest['tags'][number] & { slug: string }>();
    for (const tag of tags) {
      const slug = tagSlug(tag.name);
      if (!unique.has(slug)) unique.set(slug, { ...tag, slug });
    }
    await this.repository.replaceForImage(userId, imageId, [...unique.values()]);

    return this.listForImage(userId, imageId);
  }

  async rename(userId: string, id: string, name: string): Promise<Tag> {
    const result = await this.repository.rename(userId, id, { name, slug: tagSlug(name) });

    if (result === 'missing') throw notFound();
    if (result === 'duplicate') {
      const message = 'Ya tienes un tag con ese nombre';
      throw new AppError('CONFLICT', message, [{ path: 'name', message }]);
    }

    const tag = await this.repository.find(userId, id);
    if (!tag) throw notFound();
    return toPublicTag(tag);
  }

  async delete(userId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(userId, id))) throw notFound();
  }

  /** Saves nothing. They depend on the user's tags, so they are never shared. */
  async suggest(userId: string, imageId: string): Promise<TagSuggestionsResponse> {
    const image = await this.images.getById(imageId);
    const all = await this.repository.list(userId);
    const known = [...all].sort((a, b) => b.count - a.count).map((tag) => tag.name);
    const current = await this.repository.listForImage(userId, imageId);

    this.usage.consume(userId);
    const answer = await this.ai.generateObject({
      name: 'tag_suggestions',
      schema: tagSuggestionSchema,
      prompt: buildPrompt(image, known),
      images: [image.mediumUrl],
      example: buildExample(image),
    });
    const imageTags = current.map((tag) => tag.name);

    return { items: pickSuggestions(answer.tags, known, imageTags) };
  }
}

function notFound(): AppError {
  return new AppError('NOT_FOUND', 'El tag no existe');
}
