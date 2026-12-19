import { createHash } from 'node:crypto';

/** Keeps a document well under the limits of the model and of the free tier. */
const MAX_TEXT_LENGTH = 1500;

export interface DescribedImage {
  title: string;
  description: string | null;
  keywords: string[];
  mission: string | null;
  rover: string | null;
  camera: string | null;
}

/**
 * `gemini-embedding-2` takes the task inside the text, with one format for what is stored
 * and another for what is asked. See https://ai.google.dev/gemini-api/docs/embeddings.
 */
export function documentText(image: DescribedImage): string {
  const parts = [
    image.description,
    image.keywords.join(', '),
    image.mission && `Mission: ${image.mission}`,
    image.rover && `Rover: ${image.rover}`,
    image.camera && `Camera: ${image.camera}`,
  ];
  const text = parts.filter(Boolean).join('. ').replace(/\s+/g, ' ');

  return `title: ${image.title || 'none'} | text: ${text}`.slice(0, MAX_TEXT_LENGTH);
}

export function queryText(query: string): string {
  return `task: search result | query: ${query}`;
}

/** Changes when the text to represent changes, so unchanged images are not embedded again. */
export function contentHash(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}
