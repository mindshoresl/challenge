import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().min(1),
  media_type: z.enum(['image', 'video']).optional(),
  title: z.string().optional(),
  keywords: z.string().optional(),
  year_start: z
    .string()
    .regex(/^\d{4}$/)
    .optional(),
  year_end: z
    .string()
    .regex(/^\d{4}$/)
    .optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  semantic: z.coerce.boolean().optional().default(false),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

export interface SearchItem {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  mediaType: 'image' | 'video' | 'audio';
  dateCreated: string;
  center: string;
  thumbnail: string;
  photographer?: string;
  location?: string;
  album?: string;
  secondaryCreator?: string;
}

export interface SearchResponse {
  items: SearchItem[];
  totalHits: number;
  page: number;
}
