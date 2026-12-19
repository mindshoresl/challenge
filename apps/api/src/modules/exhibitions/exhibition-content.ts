import {
  exhibitionImageSchema,
  type NasaImage,
  type PublishExhibitionRequest,
} from '@orbita/contracts';
import { z } from 'zod';

/** What is saved: the texts and a copy of the NASA data, so the collection can change. */
export const exhibitionContentSchema = z.object({
  title: z.string(),
  introduction: z.string(),
  aiAssisted: z.boolean(),
  items: z.array(z.object({ imageId: z.string(), text: z.string(), image: exhibitionImageSchema })),
});

export type ExhibitionContent = z.infer<typeof exhibitionContentSchema>;

/** `null` when some item is not among the images. */
export function buildContent(
  { title, introduction, aiAssisted, items }: PublishExhibitionRequest,
  images: NasaImage[],
): ExhibitionContent | null {
  const byId = new Map(images.map((image) => [image.id, image]));
  const copies: ExhibitionContent['items'] = [];

  for (const { imageId, text } of items) {
    const image = byId.get(imageId);
    if (!image) return null;
    // Parsing keeps only the fields of the public image.
    copies.push({ imageId, text, image: exhibitionImageSchema.parse(image) });
  }

  return { title, introduction, aiAssisted, items: copies };
}
