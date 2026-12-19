import { z } from 'zod';
import { imageIdSchema } from './images.js';

export const MIN_COMPARED_IMAGES = 2;
export const MAX_COMPARED_IMAGES = 4;

const text = z.string().trim().min(1);

/** Body of `POST /comparisons`. */
export const createComparisonRequestSchema = z.strictObject({
  imageIds: z
    .array(imageIdSchema)
    .min(MIN_COMPARED_IMAGES, `Elige al menos ${MIN_COMPARED_IMAGES} imágenes`)
    .max(MAX_COMPARED_IMAGES, `Se comparan hasta ${MAX_COMPARED_IMAGES} imágenes`)
    .refine((ids) => new Set(ids).size === ids.length, 'Hay imágenes repetidas'),
});

/** What the model writes about a set of images. The API also checks that the ids are the sent ones. */
export const comparisonContentSchema = z.object({
  overview: text,
  similarities: z.array(text).min(1),
  differences: z
    .array(
      z.object({
        aspect: text,
        perImage: z.array(z.object({ imageId: z.string(), observation: text })),
      }),
    )
    .min(1),
  takeaway: text,
});

export const comparisonSchema = z.object({
  imageIds: z.array(z.string()),
  content: comparisonContentSchema,
  model: z.string(),
  createdAt: z.iso.datetime(),
});

export type CreateComparisonRequest = z.infer<typeof createComparisonRequestSchema>;
export type ComparisonContent = z.infer<typeof comparisonContentSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
