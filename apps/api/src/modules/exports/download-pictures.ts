export const DOWNLOAD_CONCURRENCY = 4;

/** The PDF library draws only JPEG and PNG. */
const DRAWABLE = /^data:image\/(jpeg|jpg|png);/;

/**
 * Downloads keeping the order of `urls`, a few at a time. A picture that fails, cannot be
 * drawn or does not arrive before `signal` aborts is `null`: it never stops the export.
 */
export async function downloadPictures(
  urls: string[],
  download: (url: string, signal: AbortSignal) => Promise<string>,
  signal: AbortSignal,
): Promise<(string | null)[]> {
  const pictures = urls.map((): string | null => null);
  let next = 0;

  async function worker(): Promise<void> {
    while (next < urls.length && !signal.aborted) {
      const index = next++;
      try {
        const picture = await download(urls[index]!, signal);
        if (DRAWABLE.test(picture)) {
          pictures[index] = picture.replace('data:image/jpg;', 'data:image/jpeg;');
        }
      } catch {
        // Stays `null`: the sheet says the image is missing.
      }
    }
  }

  await Promise.all(Array.from({ length: DOWNLOAD_CONCURRENCY }, worker));
  return pictures;
}
