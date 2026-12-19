import { z } from 'zod';
import { imageIdSchema, roverSchema } from './images.js';

export const MIN_EXHIBITION_IMAGES = 3;
export const MAX_EXHIBITION_IMAGES = 12;
export const EXHIBITION_TITLE_MAX_LENGTH = 100;
export const EXHIBITION_INTRODUCTION_MAX_LENGTH = 1000;
export const EXHIBITION_TEXT_MAX_LENGTH = 600;

const requiredText = (missing: string, max: number) =>
  z.string().trim().min(1, missing).max(max, `Admite hasta ${max} caracteres`);

const imageCountMessage = `Una exhibición lleva entre ${MIN_EXHIBITION_IMAGES} y ${MAX_EXHIBITION_IMAGES} imágenes`;

/** Body of `POST /collections/:id/exhibition`. The order of `items` is the order of the tour. */
export const publishExhibitionRequestSchema = z.strictObject({
  title: requiredText('Escribe un título', EXHIBITION_TITLE_MAX_LENGTH),
  introduction: requiredText('Escribe una introducción', EXHIBITION_INTRODUCTION_MAX_LENGTH),
  items: z
    .array(
      z.strictObject({
        imageId: imageIdSchema,
        text: requiredText('Escribe un texto para esta imagen', EXHIBITION_TEXT_MAX_LENGTH),
      }),
    )
    .min(MIN_EXHIBITION_IMAGES, imageCountMessage)
    .max(MAX_EXHIBITION_IMAGES, imageCountMessage)
    .refine(
      (items) => new Set(items.map((item) => item.imageId)).size === items.length,
      'Hay imágenes repetidas',
    ),
  /** The texts were prepared with the help of the AI, and the public page says so. */
  aiAssisted: z.boolean(),
});

const itemTexts = z.array(z.object({ imageId: z.string(), text: z.string() }));

/** Response of `POST /collections/:id/exhibition/draft`: a proposal that is not saved. */
export const exhibitionDraftSchema = z.object({
  title: z.string(),
  introduction: z.string(),
  items: itemTexts,
});

/** What the owner gets about their published exhibition. */
export const exhibitionSchema = exhibitionDraftSchema.extend({
  slug: z.string(),
  aiAssisted: z.boolean(),
  publishedAt: z.iso.datetime(),
});

/** The NASA data shown in a scene. It carries no id of ours. */
export const exhibitionImageSchema = z.object({
  title: z.string(),
  takenAt: z.iso.datetime().nullable(),
  mission: z.string().nullable(),
  rover: roverSchema.nullable(),
  camera: z.string().nullable(),
  credit: z.string().nullable(),
  mediumUrl: z.string(),
  originalUrl: z.string(),
});

/** Response of `GET /exhibitions/:slug`, which anyone can read. */
export const publicExhibitionSchema = z.object({
  title: z.string(),
  introduction: z.string(),
  aiAssisted: z.boolean(),
  publishedAt: z.iso.datetime(),
  items: z.array(z.object({ text: z.string(), image: exhibitionImageSchema })),
});

export type PublishExhibitionRequest = z.infer<typeof publishExhibitionRequestSchema>;
export type ExhibitionDraft = z.infer<typeof exhibitionDraftSchema>;
export type Exhibition = z.infer<typeof exhibitionSchema>;
export type ExhibitionImage = z.infer<typeof exhibitionImageSchema>;
export type PublicExhibition = z.infer<typeof publicExhibitionSchema>;
