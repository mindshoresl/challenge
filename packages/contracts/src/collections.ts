import { z } from 'zod';
import { imageIdSchema, imageSchema } from './images.js';
import { MAX_TAGS_PER_IMAGE } from './tags.js';

export const MAX_COLLECTIONS_PER_USER = 50;
export const MAX_IMAGES_PER_COLLECTION = 200;
export const COLLECTION_NAME_MAX_LENGTH = 80;
export const COLLECTION_DESCRIPTION_MAX_LENGTH = 500;
export const NOTE_MAX_LENGTH = 500;

const nameSchema = z
  .string()
  .trim()
  .min(1, 'Escribe un nombre')
  .max(
    COLLECTION_NAME_MAX_LENGTH,
    `El nombre admite hasta ${COLLECTION_NAME_MAX_LENGTH} caracteres`,
  );

const descriptionSchema = z
  .string()
  .trim()
  .max(
    COLLECTION_DESCRIPTION_MAX_LENGTH,
    `La descripción admite hasta ${COLLECTION_DESCRIPTION_MAX_LENGTH} caracteres`,
  );

export const createCollectionRequestSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema,
});

export const updateCollectionRequestSchema = createCollectionRequestSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'No hay nada para cambiar');

export const addCollectionItemRequestSchema = z.strictObject({
  imageId: imageIdSchema,
});

export const updateCollectionItemRequestSchema = z
  .strictObject({
    note: z
      .string()
      .trim()
      .max(NOTE_MAX_LENGTH, `La nota admite hasta ${NOTE_MAX_LENGTH} caracteres`)
      .optional(),
    /** Zero-based place inside the collection. */
    position: z.number().int().min(0).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'No hay nada para cambiar');

const collectionFields = {
  id: z.string(),
  name: z.string(),
  description: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
};

export const collectionSummarySchema = z.object({
  ...collectionFields,
  imageCount: z.number().int(),
  /** Up to four, in the order of the collection. */
  thumbnails: z.array(z.string()),
});

export const collectionListResponseSchema = z.object({
  items: z.array(collectionSummarySchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});

export const collectionItemSchema = z.object({
  image: imageSchema,
  note: z.string(),
  position: z.number().int(),
  addedAt: z.iso.datetime(),
});

/** Query of `GET /collections/:id`: with several `tag`, an image needs all of them. */
export const collectionDetailQuerySchema = z.strictObject({
  tag: z
    .union([z.string(), z.array(z.string())])
    .default([])
    .transform((value) => [value].flat())
    .pipe(z.array(z.string().min(1).max(100)).max(MAX_TAGS_PER_IMAGE)),
});

export const collectionDetailSchema = z.object({
  ...collectionFields,
  /** All the images of the collection, even when `items` is filtered by tags. */
  imageCount: z.number().int(),
  items: z.array(collectionItemSchema),
});

export type CreateCollectionRequest = z.infer<typeof createCollectionRequestSchema>;
export type UpdateCollectionRequest = z.infer<typeof updateCollectionRequestSchema>;
export type AddCollectionItemRequest = z.infer<typeof addCollectionItemRequestSchema>;
export type UpdateCollectionItemRequest = z.infer<typeof updateCollectionItemRequestSchema>;
export type CollectionDetailQuery = z.infer<typeof collectionDetailQuerySchema>;
export type CollectionSummary = z.infer<typeof collectionSummarySchema>;
export type CollectionListResponse = z.infer<typeof collectionListResponseSchema>;
export type CollectionItem = z.infer<typeof collectionItemSchema>;
export type CollectionDetail = z.infer<typeof collectionDetailSchema>;
