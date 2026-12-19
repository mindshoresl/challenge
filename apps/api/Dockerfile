# Build context: the repository root.
FROM node:26-slim AS base
# OpenSSL is needed by the Prisma migration engine.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@12.15.0
# Installs are filtered, so pnpm must not try to complete them before running a script.
ENV pnpm_config_verify_deps_before_run=false
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/

FROM base AS build
RUN pnpm install --frozen-lockfile --filter orbita --filter "@orbita/api..."
COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY apps/api apps/api
RUN pnpm --filter "@orbita/api..." build

FROM base AS runtime
ENV NODE_ENV=production
RUN pnpm install --frozen-lockfile --prod --filter "@orbita/api..."
COPY --from=build /app/packages/contracts/dist packages/contracts/dist
COPY --from=build /app/apps/api/dist apps/api/dist
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/
COPY apps/api/catalog apps/api/catalog
WORKDIR /app/apps/api
USER node
EXPOSE 3000
# Migrations first, then the seed with the search catalog (idempotent; a failure must not stop the API).
# `exec` lets Node receive SIGTERM directly.
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && (node dist/database/seed.js || echo 'Seed fallido: se continua sin el catálogo') && exec node dist/main.js"]
