import { randomBytes } from 'node:crypto';
import { asciiSlug } from '../../common/text/ascii-slug.js';

/** The title, readable in the address, and a random suffix that makes it hard to guess. */
export function exhibitionSlug(title: string, suffix = randomBytes(8).toString('hex')): string {
  return `${asciiSlug(title) || 'exhibicion'}-${suffix}`;
}
