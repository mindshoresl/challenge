const MAX_LENGTH = 60;

/**
 * Only ASCII letters, numbers and dashes, safe in an address, a header and any file system.
 * Empty when the text has none of them.
 */
export function asciiSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_LENGTH)
    .replace(/^-+|-+$/g, '');
}
