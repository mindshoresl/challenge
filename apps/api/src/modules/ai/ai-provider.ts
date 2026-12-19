import type { z } from 'zod';

export const EMBEDDING_DIMENSIONS = 768;

export interface GenerateObjectRequest<T> {
  /** Short name of the expected object, sent along with its schema. */
  name: string;
  schema: z.ZodType<T>;
  prompt: string;
  /** Public image URLs. The provider decides whether it needs to download them. */
  images?: string[];
  /** Text placed right before each image, in the same order, so the model can tell them apart. */
  imageLabels?: string[];
  /** What the simulated provider answers. It must satisfy `schema`. */
  example: T;
}

/** Port to the AI service. It is also the injection token, see `AiModule`. */
export abstract class AiProvider {
  /** Model that writes the objects. Saved with every result. */
  abstract readonly model: string;

  /** Model behind `embed`. Vectors of different models cannot be compared. */
  abstract readonly embeddingModel: string;

  /** False when `embed` gives vectors without meaning, so search has to compare words. */
  abstract readonly comparesMeaning: boolean;

  abstract generateObject<T>(request: GenerateObjectRequest<T>): Promise<T>;

  abstract embed(texts: string[]): Promise<number[][]>;
}
