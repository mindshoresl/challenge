import { asciiSlug } from '../../common/text/ascii-slug.js';

export function exportFilename(collectionName: string): string {
  return `${asciiSlug(collectionName) || 'coleccion'}.pdf`;
}
