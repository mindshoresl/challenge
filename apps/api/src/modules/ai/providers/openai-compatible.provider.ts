import { Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { z } from 'zod';
import { AppError } from '../../../common/errors/app-error.js';
import { AiProvider, EMBEDDING_DIMENSIONS, type GenerateObjectRequest } from '../ai-provider.js';
import type { ImageDownloader } from '../image-downloader.js';

const TIMEOUT_MS = 45_000;
const ATTEMPTS = 2;

export interface OpenAiCompatibleOptions {
  apiKey: string;
  baseURL: string;
  model: string;
  embeddingModel: string;
  reasoningEffort?: 'minimal' | 'low' | 'medium' | 'high';
  /** Replaced in tests. */
  fetch?: typeof fetch;
}

interface Usage {
  prompt_tokens?: number;
  completion_tokens?: number;
}

/** Gemini or OpenAI, depending on the base URL. The only place that uses the SDK. */
export class OpenAiCompatibleProvider extends AiProvider {
  readonly model: string;
  readonly embeddingModel: string;
  readonly comparesMeaning = true;
  private readonly reasoningEffort: OpenAiCompatibleOptions['reasoningEffort'];
  private readonly client: OpenAI;
  private readonly logger = new Logger(OpenAiCompatibleProvider.name);

  constructor(
    options: OpenAiCompatibleOptions,
    private readonly images: ImageDownloader,
  ) {
    super();
    this.model = options.model;
    this.embeddingModel = options.embeddingModel;
    this.reasoningEffort = options.reasoningEffort;
    this.client = new OpenAI({
      apiKey: options.apiKey,
      baseURL: options.baseURL,
      fetch: options.fetch,
      timeout: TIMEOUT_MS,
      // Retries are decided here, so they do not multiply.
      maxRetries: 0,
    });
  }

  async generateObject<T>({
    name,
    schema,
    prompt,
    images = [],
    imageLabels = [],
  }: GenerateObjectRequest<T>): Promise<T> {
    const dataUrls = await Promise.all(images.map((url) => this.images.download(url)));
    const imageParts = dataUrls.flatMap((url, index) => {
      const label = imageLabels[index];
      const image = { type: 'image_url' as const, image_url: { url } };
      return label ? [{ type: 'text' as const, text: label }, image] : [image];
    });
    const jsonSchema: Record<string, unknown> = { ...z.toJSONSchema(schema) };
    delete jsonSchema.$schema;

    // A second chance when the answer does not match the schema.
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const completion = await this.call(this.model, () =>
        this.client.chat.completions.create({
          model: this.model,
          reasoning_effort: this.reasoningEffort,
          messages: [
            {
              role: 'user',
              content: [{ type: 'text', text: prompt }, ...imageParts],
            },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: { name, schema: jsonSchema, strict: true },
          },
        }),
      );

      const answer = schema.safeParse(parseJson(completion.choices?.[0]?.message.content));
      if (answer.success) return answer.data;
    }

    throw invalidAnswer();
  }

  async embed(texts: string[]): Promise<number[][]> {
    const response = await this.call(this.embeddingModel, () =>
      this.client.embeddings.create({
        model: this.embeddingModel,
        input: texts,
        dimensions: EMBEDDING_DIMENSIONS,
        encoding_format: 'float',
      }),
    );
    const vectors = response.data.map((item) => item.embedding);

    if (
      vectors.length !== texts.length ||
      vectors.some((vector) => vector.length !== EMBEDDING_DIMENSIONS)
    ) {
      throw invalidAnswer();
    }

    return vectors;
  }

  /** Retries once on transient failures and translates the rest. Logs no content. */
  private async call<T extends { usage?: Usage | null }>(
    model: string,
    request: () => PromiseLike<T>,
  ): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      const startedAt = Date.now();
      try {
        const response = await request();
        const { prompt_tokens: input = 0, completion_tokens: output = 0 } = response.usage ?? {};
        this.logger.log(
          `model=${model} ms=${Date.now() - startedAt} tokensIn=${input} tokensOut=${output}`,
        );
        return response;
      } catch (error) {
        const status = error instanceof OpenAI.APIError ? error.status : undefined;
        this.logger.warn(
          `model=${model} ms=${Date.now() - startedAt} failed status=${status ?? 'none'}`,
        );
        if (attempt < ATTEMPTS && isTransient(error)) continue;
        throw translate(error);
      }
    }
  }
}

function isTransient(error: unknown): boolean {
  if (error instanceof OpenAI.APIConnectionError) return true;
  if (!(error instanceof OpenAI.APIError)) return false;

  const status = error.status ?? 0;
  return status === 408 || status >= 500;
}

/** The provider's message never leaves this file. */
function translate(error: unknown): AppError {
  if (error instanceof OpenAI.APIError && error.status === 429) {
    return new AppError(
      'AI_QUOTA_EXCEEDED',
      'Se agotó la cuota de IA. Inténtalo más tarde; lo ya generado sigue visible',
    );
  }

  return new AppError(
    'AI_UNAVAILABLE',
    'El servicio de IA no responde. Inténtalo de nuevo más tarde',
  );
}

function invalidAnswer(): AppError {
  return new AppError(
    'AI_INVALID_RESPONSE',
    'La IA respondió algo que no pudimos usar. Inténtalo de nuevo',
  );
}

function parseJson(text: string | null | undefined): unknown {
  try {
    return JSON.parse(text ?? '');
  } catch {
    return undefined;
  }
}
