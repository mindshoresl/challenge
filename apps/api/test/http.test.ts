import 'reflect-metadata';
import { Body, Controller, Post } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { errorResponseSchema } from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppModule } from '../src/app.module.js';
import { Public } from '../src/common/auth/public.decorator.js';
import { configureApp } from '../src/app.setup.js';
import { ZodValidationPipe } from '../src/common/pipes/zod-validation.pipe.js';
import { loadEnv } from '../src/config/env.js';

const bodySchema = z.object({ name: z.string().min(1) });

@Public()
@Controller('echo')
class EchoController {
  @Post()
  echo(@Body(new ZodValidationPipe(bodySchema)) body: z.infer<typeof bodySchema>) {
    return body;
  }
}

describe('HTTP', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
      LOG_LEVEL: 'silent',
    });
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.register(env)],
      controllers: [EchoController],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>({
      bodyParser: false,
      logger: false,
    });
    configureApp(app, env);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports health without caching', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);

    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers['x-request-id']).toBeTruthy();
  });

  it('uses the error format on an unknown route', async () => {
    const response = await request(app.getHttpServer()).get('/api/unknown').expect(404);

    const { error } = errorResponseSchema.parse(response.body);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.requestId).toBe(response.headers['x-request-id']);
  });

  it('lists the invalid fields of a body', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/echo')
      .send({ name: '' })
      .expect(400);

    const { error } = errorResponseSchema.parse(response.body);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.details.map((detail) => detail.path)).toEqual(['name']);
  });

  it('uses the error format on malformed JSON', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/echo')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
  });
});
