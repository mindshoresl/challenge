import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppExceptionFilter } from './common/errors/app-exception.filter.js';
import { ConfigModule } from './config/config.module.js';
import type { Env } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { AUTH_THROTTLER, skipUnlessAuthRateLimited } from './modules/auth/auth-rate-limit.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CollectionsModule } from './modules/collections/collections.module.js';
import { ComparisonsModule } from './modules/comparisons/comparisons.module.js';
import { EnrichmentModule } from './modules/enrichment/enrichment.module.js';
import { ExhibitionsModule } from './modules/exhibitions/exhibitions.module.js';
import { ExportsModule } from './modules/exports/exports.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { NASA_THROTTLER, skipUnlessNasaRateLimited } from './modules/images/images-rate-limit.js';
import { ImagesModule } from './modules/images/images.module.js';
import { SemanticSearchModule } from './modules/semantic-search/semantic-search.module.js';
import { TagsModule } from './modules/tags/tags.module.js';

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.register(env),
        DatabaseModule,
        ThrottlerModule.forRoot({
          throttlers: [
            { name: 'default', ttl: 60_000, limit: env.RATE_LIMIT_PER_MINUTE },
            {
              name: AUTH_THROTTLER,
              ttl: 60_000,
              limit: env.AUTH_RATE_LIMIT_PER_MINUTE,
              skipIf: skipUnlessAuthRateLimited,
            },
            {
              name: NASA_THROTTLER,
              ttl: 60_000,
              limit: env.NASA_RATE_LIMIT_PER_MINUTE,
              skipIf: skipUnlessNasaRateLimited,
            },
          ],
        }),
        AuthModule,
        HealthModule,
        // Before ImagesModule: its route `images/:id` would capture `images/semantic-search`.
        SemanticSearchModule,
        ImagesModule,
        CollectionsModule,
        EnrichmentModule,
        ComparisonsModule,
        TagsModule,
        ExportsModule,
        ExhibitionsModule,
      ],
      providers: [
        { provide: APP_FILTER, useClass: AppExceptionFilter },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    };
  }
}
