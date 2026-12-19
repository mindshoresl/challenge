import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../config/env.js';
import { AiProvider } from './ai-provider.js';
import { AiUsageLimiter } from './ai-usage-limiter.js';
import { ImageDownloader } from './image-downloader.js';
import { MockAiProvider } from './providers/mock.provider.js';
import { OpenAiCompatibleProvider } from './providers/openai-compatible.provider.js';

/** The only place that looks at `AI_PROVIDER`. Also used by the catalog script. */
export function createAiProvider(env: Env): AiProvider {
  if (env.AI_PROVIDER === 'mock') return new MockAiProvider();

  // `loadEnv` guarantees these values for this provider.
  return new OpenAiCompatibleProvider(
    {
      apiKey: env.AI_API_KEY!,
      baseURL: env.AI_BASE_URL!,
      model: env.AI_MODEL!,
      embeddingModel: env.AI_EMBEDDING_MODEL!,
      reasoningEffort: env.AI_REASONING_EFFORT || undefined,
    },
    new ImageDownloader(),
  );
}

@Module({
  providers: [
    { provide: AiProvider, inject: [ENV], useFactory: createAiProvider },
    { provide: ImageDownloader, useFactory: () => new ImageDownloader() },
    AiUsageLimiter,
  ],
  // The downloader is also used to draw the exported PDF.
  exports: [AiProvider, AiUsageLimiter, ImageDownloader],
})
export class AiModule {}
