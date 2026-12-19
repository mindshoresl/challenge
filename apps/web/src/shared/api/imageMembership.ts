import type { NasaImage } from '@orbita/contracts';
import type { ThunkAction, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { baseApi } from './baseApi';

export interface CachePatch {
  undo: () => void;
}

/** A cached answer holding images: a single one or a page of them. */
type ImageData = NasaImage | { items: NasaImage[] };

type UpdateImageData = (
  endpointName: string,
  args: unknown,
  recipe: (draft: ImageData) => void,
) => ThunkAction<CachePatch, unknown, unknown, UnknownAction>;

/**
 * Writes, in every cached answer that shows the image, that a collection now holds it or not.
 * It goes through the `Image` tag, so it needs no knowledge of the endpoints that read images.
 */
export function patchImageMembership(
  dispatch: ThunkDispatch<unknown, unknown, UnknownAction>,
  state: unknown,
  imageId: string,
  collectionId: string,
  saved: boolean,
): CachePatch[] {
  const entries = baseApi.util.selectInvalidatedBy(state as never, [
    { type: 'Image', id: imageId },
  ]);
  const update = baseApi.util.updateQueryData as unknown as UpdateImageData;

  return entries.map(({ endpointName, originalArgs }) =>
    dispatch(
      update(endpointName, originalArgs, (draft) => {
        for (const image of 'items' in draft ? draft.items : [draft]) {
          if (image.id !== imageId || !image.collectionIds) continue;

          const others = image.collectionIds.filter((id) => id !== collectionId);
          image.collectionIds = saved ? [...others, collectionId] : others;
        }
      }),
    ),
  );
}
