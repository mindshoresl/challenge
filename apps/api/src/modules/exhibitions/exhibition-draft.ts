import {
  EXHIBITION_INTRODUCTION_MAX_LENGTH,
  EXHIBITION_TEXT_MAX_LENGTH,
  EXHIBITION_TITLE_MAX_LENGTH,
  type ExhibitionDraft,
} from '@orbita/contracts';
import { z } from 'zod';

const text = z.string().trim().min(1);

/** The answer of the model must have one text for each sent image and none for any other. */
export function draftSchemaFor(imageIds: string[]) {
  const expected = JSON.stringify([...imageIds].sort());

  return z
    .object({
      title: text,
      introduction: text,
      items: z.array(z.object({ imageId: z.string(), text })),
    })
    .refine(
      ({ items }) => JSON.stringify(items.map((item) => item.imageId).sort()) === expected,
      'The answer does not match the images of the collection',
    );
}

/** A long answer is cut to what can be published, instead of being asked for again. */
export function fitDraft({ title, introduction, items }: ExhibitionDraft): ExhibitionDraft {
  return {
    title: title.slice(0, EXHIBITION_TITLE_MAX_LENGTH),
    introduction: introduction.slice(0, EXHIBITION_INTRODUCTION_MAX_LENGTH),
    items: items.map((item) => ({
      imageId: item.imageId,
      text: item.text.slice(0, EXHIBITION_TEXT_MAX_LENGTH),
    })),
  };
}
