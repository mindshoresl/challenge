import type { ImageSearchQuery, NasaImage } from '@orbita/contracts';

/** An image as a source delivers it, before it has an id of our own. */
export type NewImage = Omit<NasaImage, 'id' | 'takenAt'> & { takenAt: Date | null };

export interface SourceResult {
  items: NewImage[];
  total: number;
}

export interface ImageSource {
  search(query: ImageSearchQuery): Promise<SourceResult>;
}
