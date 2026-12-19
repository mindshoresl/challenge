import { describe, expect, it } from 'vitest';
import { cleanTagName, putImageTagsRequestSchema, tagSlug } from './tags.js';

describe('tag normalization', () => {
  it('removes extra spaces and keeps what the person wrote', () => {
    expect(cleanTagName('  Cráter   de  Gale ')).toBe('Cráter de Gale');
  });

  it('ignores capitals and accents', () => {
    expect(tagSlug('Cráter')).toBe(tagSlug(' CRATER '));
    expect(tagSlug('Pingüino')).toBe('pinguino');
  });

  it('keeps the ñ, however it is encoded', () => {
    expect(tagSlug('Año')).toBe('año');
    expect(tagSlug('An\u0303o')).toBe('año');
    expect(tagSlug('año')).not.toBe(tagSlug('ano'));
  });

  it('limits the length and the amount of tags', () => {
    const tag = (name: string) => ({ name, origin: 'MANUAL' });
    const parse = (tags: unknown[]) => putImageTagsRequestSchema.safeParse({ tags }).success;

    expect(parse([tag('a'.repeat(30))])).toBe(true);
    expect(parse([tag('a'.repeat(31))])).toBe(false);
    expect(parse([tag('   ')])).toBe(false);
    expect(parse(Array.from({ length: 11 }, (_, index) => tag(`t${index}`)))).toBe(false);
  });
});
