import { AppError } from '../../common/errors/app-error.js';

/** The Curiosity feed publishes its images on mars.jpl.nasa.gov. */
const ALLOWED_HOSTS = new Set(['images-assets.nasa.gov', 'mars.nasa.gov', 'mars.jpl.nasa.gov']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

/** Downloads a NASA image as a data URL. The URL is checked again after every redirect. */
export class ImageDownloader {
  constructor(private readonly fetchImage: typeof fetch = fetch) {}

  async download(url: string, cancelled?: AbortSignal): Promise<string> {
    try {
      const response = await this.follow(url, cancelled);
      const type = response.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
      const declared = Number(response.headers.get('content-length') ?? 0);
      if (!response.ok || !type.startsWith('image/') || declared > MAX_IMAGE_BYTES) {
        await response.body?.cancel();
        throw unreadableImage();
      }

      const bytes = await readLimited(response);
      return `data:${type};base64,${bytes.toString('base64')}`;
    } catch (error) {
      throw error instanceof AppError ? error : unreadableImage();
    }
  }

  private async follow(url: string, cancelled?: AbortSignal): Promise<Response> {
    const timeout = AbortSignal.timeout(TIMEOUT_MS);
    const signal = cancelled ? AbortSignal.any([cancelled, timeout]) : timeout;
    let target = new URL(url);

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) break;

      const response = await this.fetchImage(target, { redirect: 'manual', signal });
      const location = response.headers.get('location');
      if (response.status < 300 || response.status >= 400 || !location) return response;

      await response.body?.cancel();
      target = new URL(location, target);
    }

    throw unreadableImage();
  }
}

/** Stops reading as soon as the limit is passed, whatever the headers said. */
async function readLimited(response: Response): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let size = 0;

  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_IMAGE_BYTES) throw unreadableImage();
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

function unreadableImage(): AppError {
  return new AppError('AI_UNAVAILABLE', 'No pudimos leer esta imagen para analizarla');
}
