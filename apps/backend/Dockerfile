FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/backend/package.json apps/backend/package.json
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/backend ./apps/backend
RUN pnpm --filter backend run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=build /app/apps/backend/dist ./dist
COPY --from=deps /app/node_modules ./node_modules
COPY apps/backend/package.json ./
EXPOSE 3000
CMD ["node", "dist/index.js"]
