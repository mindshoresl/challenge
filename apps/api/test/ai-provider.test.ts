import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ImageDownloader, MAX_IMAGE_BYTES } from '../src/modules/ai/image-downloader.js';
import { OpenAiCompatibleProvider } from '../src/modules/ai/providers/openai-compatible.provider.js';

const schema = z.object({ answer: z.string() });
const request = { name: 'test', schema, prompt: 'hola', example: { answer: '' } };

const completion = (content: string) =>
  Response.json({ choices: [{ message: { content } }], usage: { prompt_tokens: 1 } });
const failure = (status: number) =>
  Response.json({ error: { message: 'detalle interno del proveedor' } }, { status });

/** A provider whose network answers these responses, in order. */
function providerAnswering(...responses: Response[]) {
  const network = vi.fn<typeof fetch>();
  for (const response of responses) network.mockResolvedValueOnce(response);

  const provider = new OpenAiCompatibleProvider(
    {
      apiKey: 'test',
      baseURL: 'https://ai.example.com/v1',
      model: 'model',
      embeddingModel: 'embedding',
      reasoningEffort: 'low',
      fetch: network,
    },
    new ImageDownloader(network),
  );

  return { provider, network };
}

describe('OpenAiCompatibleProvider: request', () => {
  it('asks for the configured reasoning effort', async () => {
    const { provider, network } = providerAnswering(completion('{"answer":"ok"}'));

    await provider.generateObject(request);

    const body = network.mock.calls[0]?.[1]?.body;
    expect(JSON.parse(String(body))).toMatchObject({ reasoning_effort: 'low' });
  });
});

describe('OpenAiCompatibleProvider: validation', () => {
  it('asks again when the answer does not match the schema', async () => {
    const { provider, network } = providerAnswering(
      completion('no es JSON'),
      completion('{"answer":"ok"}'),
    );

    await expect(provider.generateObject(request)).resolves.toEqual({ answer: 'ok' });
    expect(network).toHaveBeenCalledTimes(2);
  });

  it('gives up after the second invalid answer', async () => {
    const { provider, network } = providerAnswering(completion('{}'), completion('{}'));

    await expect(provider.generateObject(request)).rejects.toMatchObject({
      code: 'AI_INVALID_RESPONSE',
    });
    expect(network).toHaveBeenCalledTimes(2);
  });
});

describe('OpenAiCompatibleProvider: errors', () => {
  it('does not retry an exhausted quota', async () => {
    const { provider, network } = providerAnswering(failure(429));

    await expect(provider.generateObject(request)).rejects.toMatchObject({
      code: 'AI_QUOTA_EXCEEDED',
    });
    expect(network).toHaveBeenCalledTimes(1);
  });

  it('retries a server error once', async () => {
    const { provider, network } = providerAnswering(failure(503), completion('{"answer":"ok"}'));

    await expect(provider.generateObject(request)).resolves.toEqual({ answer: 'ok' });
    expect(network).toHaveBeenCalledTimes(2);
  });

  it('hides the message of the provider', async () => {
    const { provider, network } = providerAnswering(failure(401));

    const error: unknown = await provider.generateObject(request).catch((reason) => reason);

    expect(error).toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(String(error)).not.toContain('detalle interno');
    expect(network).toHaveBeenCalledTimes(1);
  });
});

const picture = (headers: Record<string, string> = {}, size = 3) =>
  new Response(new Uint8Array(size), { headers: { 'content-type': 'image/jpeg', ...headers } });
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

const download = (url: string, ...responses: Response[]) => {
  const network = vi.fn<typeof fetch>();
  for (const response of responses) network.mockResolvedValueOnce(response);

  return { result: new ImageDownloader(network).download(url), network };
};

const NASA_URL = 'https://images-assets.nasa.gov/a.jpg';

describe('ImageDownloader', () => {
  it('returns a data URL, also after a redirect between allowed hosts', async () => {
    const { result } = download(NASA_URL, redirect('https://mars.nasa.gov/b.jpg'), picture());

    await expect(result).resolves.toBe('data:image/jpeg;base64,AAAA');
  });

  it.each([
    'http://images-assets.nasa.gov/a.jpg',
    'https://example.com/a.jpg',
    'https://images-assets.nasa.gov.example.com/a.jpg',
  ])('does not request %s', async (url) => {
    const { result, network } = download(url);

    await expect(result).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(network).not.toHaveBeenCalled();
  });

  it('rejects a redirect to another host', async () => {
    const { result, network } = download(NASA_URL, redirect('https://example.com/a.jpg'));

    await expect(result).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(network).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['declared too large', picture({ 'content-length': String(MAX_IMAGE_BYTES + 1) })],
    ['too large without saying so', picture({}, MAX_IMAGE_BYTES + 1)],
    ['not an image', picture({ 'content-type': 'text/html' })],
  ])('rejects a file %s', async (_case, response) => {
    const { result } = download(NASA_URL, response);

    await expect(result).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
  });
});
