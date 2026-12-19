import { z } from 'zod';
import { imageSchema } from './images.js';

export const MIN_DESCRIPTION_LENGTH = 3;
export const SEARCH_DESCRIPTION_MAX_LENGTH = 200;
export const MAX_SEMANTIC_PAGE = 100;

const descriptionSchema = z
  .string()
  .trim()
  .min(
    MIN_DESCRIPTION_LENGTH,
    `Describe lo que buscas con al menos ${MIN_DESCRIPTION_LENGTH} letras`,
  )
  .max(
    SEARCH_DESCRIPTION_MAX_LENGTH,
    `La descripción admite hasta ${SEARCH_DESCRIPTION_MAX_LENGTH} caracteres`,
  );

/** The search box of the web. */
export const semanticSearchFormSchema = z.object({ q: descriptionSchema });

/** Query of `GET /images/semantic-search`. */
export const semanticSearchQuerySchema = z.strictObject(
  {
    q: descriptionSchema,
    page: z.coerce
      .number()
      .int()
      .min(1, 'La primera página es la 1')
      .max(MAX_SEMANTIC_PAGE, `Se admiten hasta ${MAX_SEMANTIC_PAGE} páginas`)
      .default(1),
  },
  { error: 'La búsqueda tiene parámetros desconocidos' },
);

/** `text` is the word search used when the AI provider cannot compare meanings. */
export const semanticSearchModeSchema = z.enum(['semantic', 'text']);

export const semanticSearchResponseSchema = z.object({
  items: z.array(
    imageSchema.extend({
      /** From -1 to 1, higher is closer. `null` in text mode. */
      similarity: z.number().nullable(),
    }),
  ),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
  /** Images that can be found this way. */
  catalogSize: z.number().int(),
  mode: semanticSearchModeSchema,
});

export type SemanticSearchQuery = z.infer<typeof semanticSearchQuerySchema>;
export type SemanticSearchMode = z.infer<typeof semanticSearchModeSchema>;
export type SemanticSearchResponse = z.infer<typeof semanticSearchResponseSchema>;
