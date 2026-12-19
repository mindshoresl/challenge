import { describe, expect, it } from 'vitest';
import { comparisonSchemaFor } from '../src/modules/comparisons/comparison.schema.js';
import { imageSetKey } from '../src/modules/comparisons/image-set-key.js';

const answer = (ids: string[]) => ({
  overview: 'Las une Marte.',
  similarities: ['Suelo rocoso.'],
  differences: [
    { aspect: 'Luz', perImage: ids.map((imageId) => ({ imageId, observation: 'Clara.' })) },
  ],
  takeaway: 'Se parecen.',
});

const accepts = (ids: string[]) => comparisonSchemaFor(['a', 'b']).safeParse(answer(ids)).success;

describe('comparison rules', () => {
  it('gives the same key whatever the order', () => {
    expect(imageSetKey(['b', 'a', 'c'])).toBe(imageSetKey(['c', 'b', 'a']));
    expect(imageSetKey(['a', 'b'])).not.toBe(imageSetKey(['a', 'c']));
  });

  it('accepts the sent ids in any order', () => {
    expect(accepts(['b', 'a'])).toBe(true);
  });

  it.each([
    ['a missing image', ['a']],
    ['an unknown image', ['a', 'c']],
    ['an extra image', ['a', 'b', 'c']],
    ['a repeated image', ['a', 'a']],
  ])('rejects %s', (_case, ids) => {
    expect(accepts(ids)).toBe(false);
  });
});
