import { z } from 'zod';

export const suggestTagsSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(''),
  keywords: z.array(z.string()).optional().default([]),
  center: z.string().optional().default(''),
  photographer: z.string().optional(),
  location: z.string().optional(),
});

export type SuggestTagsBody = z.infer<typeof suggestTagsSchema>;
