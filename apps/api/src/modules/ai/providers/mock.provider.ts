import { createHash } from 'node:crypto';
import { AiProvider, EMBEDDING_DIMENSIONS, type GenerateObjectRequest } from '../ai-provider.js';

/** Deterministic and offline. Each feature writes its own example, marked as such. */
export class MockAiProvider extends AiProvider {
  readonly model = 'mock';
  readonly embeddingModel: string = 'mock';
  readonly comparesMeaning: boolean = false;

  generateObject<T>({ schema, example }: GenerateObjectRequest<T>): Promise<T> {
    return Promise.resolve(schema.parse(example));
  }

  embed(texts: string[]): Promise<number[][]> {
    return Promise.resolve(texts.map(toVector));
  }
}

/** Unit vector derived from the text: equal texts give equal vectors. */
function toVector(text: string): number[] {
  const bytes = createHash('shake256', { outputLength: EMBEDDING_DIMENSIONS })
    .update(text)
    .digest();
  const values = Array.from(bytes, (byte) => byte - 127.5);
  const length = Math.hypot(...values);

  return values.map((value) => value / length);
}
