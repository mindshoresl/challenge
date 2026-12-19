/** The same set of images gives the same key, whatever the order. */
export function imageSetKey(imageIds: string[]): string {
  return [...imageIds].sort().join(',');
}

export function idsFromKey(key: string): string[] {
  return key.split(',');
}
