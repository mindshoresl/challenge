import 'reflect-metadata';
import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { type Env, loadEnv } from './config/env.js';

function readEnv(): Env {
  try {
    return loadEnv(process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

const env = readEnv();

const app = await NestFactory.create<NestExpressApplication>(AppModule.register(env), {
  bodyParser: false,
  logger: new ConsoleLogger({ json: true }),
});

configureApp(app, env);
// Closes connections cleanly on SIGTERM.
app.enableShutdownHooks();

await app.listen(env.PORT, '0.0.0.0');
