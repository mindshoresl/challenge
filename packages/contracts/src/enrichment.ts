import { z } from 'zod';

/** The label of the generated text, the same on screen and in the exported PDF. */
export const AI_CONTEXT_TITLE = 'Contexto con IA';
export const AI_DISCLAIMER =
  'Lo escribe un modelo de IA y puede equivocarse. No son datos de NASA.';

const text = z.string().trim().min(1);

/** What the model writes about one image. The API also validates its answer with this. */
export const enrichmentContentSchema = z.object({
  summary: text,
  curiosities: z.array(text).length(3),
  historicalContext: text,
  /** What cannot be asserted from the image and its metadata. */
  caveat: text.nullable(),
});

/** Response of `GET` and `POST /images/:id/enrichment`. */
export const imageEnrichmentSchema = z.object({
  imageId: z.string(),
  content: enrichmentContentSchema,
  model: z.string(),
  createdAt: z.iso.datetime(),
});

export type EnrichmentContent = z.infer<typeof enrichmentContentSchema>;
export type ImageEnrichment = z.infer<typeof imageEnrichmentSchema>;
