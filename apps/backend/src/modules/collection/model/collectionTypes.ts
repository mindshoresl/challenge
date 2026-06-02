import { z } from 'zod';

export const createCollectionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional().default(''),
});

export const updateCollectionSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().max(500).optional(),
});

export const updateItemTagsSchema = z.object({
  tags: z.array(z.string().min(1).max(50)).min(0).max(20),
});

export const addItemSchema = z.object({
  nasaId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().default(''),
  thumbnail: z.string().optional().default(''),
  mediaType: z.enum(['image', 'video', 'audio']).optional().default('image'),
  keywords: z.array(z.string()).optional().default([]),
  center: z.string().optional().default(''),
  dateCreated: z.string().optional().default(''),
  photographer: z.string().optional(),
  location: z.string().optional(),
  enrichedContent: z
    .object({
      funFacts: z.array(z.string()),
      historicalContext: z.string(),
    })
    .optional(),
});

export type CreateCollectionDTO = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionDTO = z.infer<typeof updateCollectionSchema>;
export type AddItemDTO = z.infer<typeof addItemSchema>;

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionItem {
  collectionId: string;
  nasaId: string;
  userId: string;
  title: string;
  description: string;
  thumbnail: string;
  mediaType: string;
  keywords: string[];
  center: string;
  dateCreated: string;
  photographer?: string;
  location?: string;
  enrichedContent?: {
    funFacts: string[];
    historicalContext: string;
  };
  savedAt: string;
}
