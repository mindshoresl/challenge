FROM node:24-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /workspace

FROM base AS workspace

COPY . .
RUN pnpm install --frozen-lockfile

FROM workspace AS api-build

RUN pnpm --filter @mindshore/api build
RUN pnpm --filter @mindshore/api --prod deploy /prod/api

FROM base AS api

ENV NODE_ENV=production

WORKDIR /app
COPY --from=api-build /prod/api ./

EXPOSE 8080
CMD ["pnpm", "start"]

FROM workspace AS web-build

ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL

RUN pnpm --filter @mindshore/web build

FROM nginx:1.29-alpine AS web

COPY --from=web-build /workspace/packages/web/dist /usr/share/nginx/html

EXPOSE 80
