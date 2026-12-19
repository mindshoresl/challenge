import { describe, expect, it } from 'vitest';
import { imageSearchQuerySchema } from './images.js';

function invalidPaths(query: Record<string, string>) {
  const result = imageSearchQuerySchema.safeParse(query);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('imageSearchQuerySchema', () => {
  it('fills the defaults and converts the numbers that come from the URL', () => {
    expect(imageSearchQuerySchema.parse({ yearFrom: '2020' })).toEqual({
      mode: 'library',
      yearFrom: 2020,
      page: 1,
      pageSize: 24,
    });
  });

  it('accepts a rover search by camera and sol', () => {
    const query = { mode: 'mars', rover: 'curiosity', camera: 'MAST_LEFT', sol: '1000' };

    expect(invalidPaths(query)).toEqual([]);
  });

  it('rejects the filters of the other mode instead of ignoring them', () => {
    expect(invalidPaths({ mode: 'library', rover: 'curiosity' })).toEqual(['rover']);
    expect(invalidPaths({ mode: 'mars', rover: 'curiosity', q: 'mars' })).toEqual(['q']);
  });

  it('requires a rover and a camera that belongs to it', () => {
    expect(invalidPaths({ mode: 'mars' })).toEqual(['rover']);
    expect(invalidPaths({ mode: 'mars', rover: 'perseverance', camera: 'MAST_LEFT' })).toEqual([
      'camera',
    ]);
  });

  it('rejects sol together with dates, and inverted ranges', () => {
    const mars = { mode: 'mars', rover: 'curiosity' };

    expect(invalidPaths({ ...mars, sol: '1', dateFrom: '2020-01-01' })).toEqual(['sol']);
    expect(invalidPaths({ ...mars, dateFrom: '2020-01-02', dateTo: '2020-01-01' })).toEqual([
      'dateTo',
    ]);
    expect(invalidPaths({ yearFrom: '2021', yearTo: '2020' })).toEqual(['yearTo']);
  });

  it('does not page past the limit of the Image Library', () => {
    expect(invalidPaths({ page: '417', pageSize: '24' })).toEqual(['page']);
    expect(invalidPaths({ page: '416', pageSize: '24' })).toEqual([]);
  });
});
