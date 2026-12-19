/** `pnpm catalog:index-saved`: recovers the saved images whose vector failed. */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module.js';
import { loadEnv } from '../../../config/env.js';
import { EmbeddingIndexer } from '../embedding-indexer.js';

/** The free tier admits 100 embedding requests per minute. */
const PAUSE_MS = 1000;

const app = await NestFactory.createApplicationContext(AppModule.register(loadEnv(process.env)), {
  logger: ['warn', 'error'],
});

try {
  const indexer = app.get(EmbeddingIndexer, { strict: false });
  const pending = await indexer.findPending();
  console.log(`Imágenes guardadas sin vector: ${pending.length}`);

  let done = 0;
  for (const imageId of pending) {
    if (await indexer.index(imageId)) done++;
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  console.log(`Calculadas: ${done}`);
} finally {
  await app.close();
}
