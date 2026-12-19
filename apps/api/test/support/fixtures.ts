import { readFileSync } from 'node:fs';

/** Reduced copies of real NASA responses, see `test/fixtures/nasa`. */
export function nasaFixture(name: string): unknown {
  const file = new URL(`../fixtures/nasa/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8'));
}
