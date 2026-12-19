import { z } from 'zod';

export const MAX_TAGS_PER_IMAGE = 10;
export const TAG_MAX_LENGTH = 30;
export const MIN_TAG_SUGGESTIONS = 3;
export const MAX_TAG_SUGGESTIONS = 6;

/** The name as it is saved and shown: no extra spaces, written as the person wrote it. */
export function cleanTagName(name: string): string {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ');
}

/**
 * What makes two tags the same one: capitals and accents do not count. The `ñ` is a letter of
 * its own, so it is set aside while the accents are removed: "año" and "ano" stay apart.
 */
export function tagSlug(name: string): string {
  return cleanTagName(name)
    .toLowerCase()
    .split('ñ')
    .map((part) => part.normalize('NFD').replace(/\p{M}/gu, ''))
    .join('ñ');
}

const tagNameSchema = z
  .string()
  .transform(cleanTagName)
  .pipe(
    z
      .string()
      .min(1, 'Escribe un tag')
      .max(TAG_MAX_LENGTH, `Un tag admite hasta ${TAG_MAX_LENGTH} caracteres`),
  );

export const tagOriginSchema = z.enum(['MANUAL', 'AI']);

/** Body of `PUT /images/:id/tags`: the whole list of tags of the image. */
export const putImageTagsRequestSchema = z.strictObject({
  tags: z
    .array(z.strictObject({ name: tagNameSchema, origin: tagOriginSchema }))
    .max(MAX_TAGS_PER_IMAGE, `Una imagen admite hasta ${MAX_TAGS_PER_IMAGE} tags`),
});

export const updateTagRequestSchema = z.strictObject({ name: tagNameSchema });

export const imageTagSchema = z.object({
  id: z.string(),
  name: z.string(),
  origin: tagOriginSchema,
});

export const imageTagsResponseSchema = z.object({ items: z.array(imageTagSchema) });

export const tagSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** How many images have it. */
  count: z.number().int(),
});

export const tagListResponseSchema = z.object({
  items: z.array(tagSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});

/** Proposals of the AI. Nothing is saved until the person accepts them. */
export const tagSuggestionsResponseSchema = z.object({
  items: z.array(z.string()).max(MAX_TAG_SUGGESTIONS),
});

export type TagOrigin = z.infer<typeof tagOriginSchema>;
export type PutImageTagsRequest = z.infer<typeof putImageTagsRequestSchema>;
export type UpdateTagRequest = z.infer<typeof updateTagRequestSchema>;
export type ImageTag = z.infer<typeof imageTagSchema>;
export type ImageTagsResponse = z.infer<typeof imageTagsResponseSchema>;
export type Tag = z.infer<typeof tagSchema>;
export type TagListResponse = z.infer<typeof tagListResponseSchema>;
export type TagSuggestionsResponse = z.infer<typeof tagSuggestionsResponseSchema>;
