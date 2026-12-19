import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { NewImage } from '../../images/sources/image-source.js';

/** `apps/api/catalog`, the same distance from `src` and from `dist`. */
export const CATALOG_PATH = fileURLToPath(
  new URL('../../../../catalog/catalog.jsonl.gz', import.meta.url),
);

export interface CatalogEntry {
  image: NewImage;
  model: string;
  contentHash: string;
  /** Int8 components in base64, see `encodeVector`. */
  vector: string;
}

/**
 * One byte per component, so the catalog fits in the repository. The scale is not kept:
 * cosine distance only looks at the direction of a vector.
 */
export function encodeVector(vector: number[]): string {
  const max = Math.max(...vector.map(Math.abs)) || 1;
  const bytes = Int8Array.from(vector, (value) => Math.round((value / max) * 127));

  return Buffer.from(bytes.buffer).toString('base64');
}

export function decodeVector(encoded: string): number[] {
  const buffer = Buffer.from(encoded, 'base64');
  return Array.from(new Int8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength));
}

/** A catalog that does not exist yet is empty. */
export async function readCatalog(path: string): Promise<CatalogEntry[]> {
  if (!existsSync(path)) return [];

  const lines = gunzipSync(await readFile(path))
    .toString('utf8')
    .split('\n')
    .filter(Boolean);

  return lines.map((line) => {
    const entry = JSON.parse(line) as CatalogEntry;
    const { takenAt } = entry.image;
    return { ...entry, image: { ...entry.image, takenAt: takenAt && new Date(takenAt) } };
  });
}

/** Writes aside and renames, so an interrupted run never leaves half a file. */
export async function writeCatalog(path: string, entries: CatalogEntry[]): Promise<void> {
  const text = entries.map((entry) => JSON.stringify(entry)).join('\n');

  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.tmp`, gzipSync(text, { level: 9 }));
  await rename(`${path}.tmp`, path);
}
