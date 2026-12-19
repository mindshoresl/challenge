import type { NasaImage } from '@orbita/contracts';

/** Marks an answer with the images it holds, so it is updated when one of them changes. */
export function imageTags(result: { items: NasaImage[] } | undefined) {
  return result?.items.map((image) => ({ type: 'Image' as const, id: image.id })) ?? [];
}
