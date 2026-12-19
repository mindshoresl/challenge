import { comparisonContentSchema } from '@orbita/contracts';

/**
 * Every aspect must have exactly one observation for each sent image and none for any other.
 * An answer that fails this is an invalid answer of the model.
 */
export function comparisonSchemaFor(imageIds: string[]) {
  const expected = JSON.stringify([...imageIds].sort());

  return comparisonContentSchema.refine(
    ({ differences }) =>
      differences.every(
        ({ perImage }) => JSON.stringify(perImage.map((item) => item.imageId).sort()) === expected,
      ),
    'The answer does not match the compared images',
  );
}
