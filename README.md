# MindShore Space Curator

**Languages:** **English** | [Português (BR)](README.pt-BR.md) | [Español](README.es.md)

Fullstack application to explore NASA space images, organize custom collections, and enrich content with generative AI.

## Stack

- Monorepo: pnpm workspaces, TypeScript, Biome, and Vitest.
- Frontend: React 19, TypeScript 6, Vite 8, Tailwind CSS 4, TanStack Query, Zustand, React Hook Form, Zod, and Paraglide JS.
- Backend: Node.js 24, Elysia, Elysia.t/TypeBox, Eden Treaty, `@elysia/cors`, `@elysia/bearer`, `@elysia/jwt`, `elysia-rate-limit`, Drizzle ORM, PostgreSQL, `bcryptjs`, and OpenAI SDK.
- Database: PostgreSQL with versioned SQL migrations.
- DevOps: Docker Compose, multi-stage Dockerfile with `pnpm deploy`, and GitHub Actions.

## Features

| Requirement | Status |
| --- | --- |
| Advanced NASA search by text, date, rover, camera, and mission | Implemented |
| Semantic search in natural language | Implemented |
| User-owned custom collections | Implemented |
| Registration/login with JWT | Implemented |
| Generative AI enrichment | Implemented with OpenAI and local fallback |
| Image comparator | Implemented |
| Interactive timeline | Implemented |
| Manual tags and AI-suggested tags | Implemented |
| pt-BR, Spanish, and English internationalization | Implemented with Paraglide JS |
| Frontend/backend tests | Implemented |
| Docker Compose | Implemented |

## Architecture

```txt
packages/
  api/
    src/
      app.ts
      main.ts
      db/
      shared/
      modules/
        auth/
        nasa/
        ai/
        collections/

  web/
    src/
      components/
      hooks/
      lib/
      store/

project.inlang/
messages/
```

```mermaid
flowchart LR
  User[User]

  subgraph WebPackage[packages/web]
    Web[React 19 + Vite]
    Forms[React Hook Form + Zod]
    I18n[Paraglide JS]
    Store[Zustand Auth Store]
    Query[TanStack Query]
    Eden[Eden Treaty Client]
  end

  subgraph ApiPackage[packages/api]
    Api[Elysia App]
    Auth[Auth Module<br/>@elysia/bearer + @elysia/jwt + bcryptjs]
    NasaModule[NASA Module<br/>advanced + semantic search]
    AiModule[AI Module<br/>enrich, compare, tags]
    Collections[Collections Module]
    RateLimit[Rate Limit<br/>elysia-rate-limit]
    Drizzle[Drizzle ORM]
  end

  Postgres[(PostgreSQL)]
  Nasa[NASA APIs<br/>Mars Rover Photos + Image and Video Library]
  OpenAI[OpenAI API]

  User --> Web
  Web --> Forms
  Web --> I18n
  Web --> Store
  Web --> Query
  Query --> Eden
  Eden -->|typed REST| Api

  Api --> Auth
  Api --> NasaModule
  Api --> AiModule
  Api --> Collections
  Api --> RateLimit

  Auth --> Drizzle
  Collections --> Drizzle
  Drizzle --> Postgres

  NasaModule --> Nasa
  NasaModule -->|interprets natural search| OpenAI
  AiModule -->|generates content| OpenAI
  AiModule -->|uses metadata as fallback| Nasa
```

All workspaces live under `packages/*`, following the pnpm monorepo pattern used by the Docker build. `api` and `web` are the deployable applications.

The backend is organized by feature modules. Each module keeps Elysia routes, `Elysia.t` schemas, business rules, and data access close to each other.

The frontend consumes the API with Eden Treaty:

```txt
Elysia routes + Elysia.t -> type App -> Eden Treaty -> typed frontend
```

This avoids a duplicated contracts package. The frontend imports the application type from `@mindshore/api/app` and response types from `@mindshore/api/types`.

Internationalization uses Paraglide JS with `project.inlang` and `messages/*` at the monorepo root. Vite compiles messages into `packages/web/src/paraglide` through `paraglideVitePlugin`; generated code is not committed.

## Local Requirements

On CachyOS/Arch:

```bash
sudo pacman -Syu
sudo pacman -S --needed nodejs npm pnpm docker docker-compose postgresql
```

This project targets Node `24.x` and pnpm `11.x`.

## Quick Setup

```bash
cp .env.example .env
pnpm install
docker compose up -d postgres
pnpm db:migrate
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:8080/api/health

## Docker

```bash
cp .env.example .env
docker compose up --build
```

Compose starts:

- `postgres` on `localhost:5432`
- `api` on `localhost:8080`
- `web` on `localhost:5173`

The root Dockerfile uses separate targets for `api` and `web`. The API image follows pnpm's monorepo recipe with `pnpm deploy --prod`, copying only the API package, migrations, and required production dependencies.

Inside Docker, Compose overrides the API `DATABASE_URL` to use the internal `postgres` hostname. For local execution outside Compose, use the `.env.example` value pointing to `localhost`.

## Environment Variables

See [.env.example](.env.example).

- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: strong secret used to sign tokens.
- `NASA_API_KEY`: free NASA key. `DEMO_KEY` works for development but can return `429`.
- `OPENAI_API_KEY`: optional. Without a key, the API returns deterministic summaries/tags to keep the flow testable.
- `OPENAI_MODEL`: model used by AI calls. Default: `gpt-5-mini`.
- `VITE_API_URL`: API origin used by the frontend.

## Scripts

```bash
pnpm dev          # web + api
pnpm dev:web      # frontend only
pnpm dev:api      # backend only
pnpm db:migrate   # apply SQL migrations
pnpm lint         # Biome across projects
pnpm check        # API typecheck + web build/typecheck
pnpm test         # Vitest for api and web
pnpm build        # API typecheck + frontend build
```

## Main API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- `GET /api/nasa/search`
- `POST /api/nasa/semantic-search`
- `POST /api/ai/enrich`
- `POST /api/ai/compare`
- `POST /api/ai/tags`
- `GET /api/collections`
- `POST /api/collections`
- `PATCH /api/collections/:collectionId`
- `DELETE /api/collections/:collectionId`
- `GET /api/collections/:collectionId/items`
- `POST /api/collections/:collectionId/items`
- `DELETE /api/collections/:collectionId/items/:itemId`
- `POST /api/collections/:collectionId/items/:itemId/tags`

## Technical Decisions

- Elysia was chosen to reduce boilerplate and keep validation, types, and HTTP contracts close to each route.
- Eden Treaty replaces a manual client and large shared schemas while preserving end-to-end type safety.
- Drizzle was chosen over Prisma because it is lighter, SQL-like, and explicit.
- The project started with Rsbuild, then moved to Vite to use Paraglide's official `paraglideVitePlugin`, keeping simple HMR and tree-shakable messages.
- Paraglide JS was chosen for i18n because it compiles messages into typed, tree-shakable ESM functions, avoiding large runtime dictionaries. https://paraglidejs.com/benchmark
- `pnpm deploy` is used in Docker to avoid shipping the whole workspace in the final API image.
- The backend uses two NASA providers: Mars Rover Photos for rover/camera filters and NASA Image and Video Library as general search and fallback.
- Semantic search uses OpenAI when a key is available and local heuristics otherwise, keeping the feature testable without mandatory cost.
- Image exploration is public; login is required for collections, AI actions, comparison, and tags, isolating data by user.
- In-memory rate limiting protects endpoints that call NASA/OpenAI. Redis would be the natural production upgrade.

## Security and Trade-offs

- Secrets stay only in the backend and are not exposed to the web bundle. The frontend receives only `VITE_API_URL`.
- JWTs are sent through the `Authorization: Bearer` header and persisted in `localStorage` to keep the challenge delivery simple. This avoids cookie/CSRF complexity in the demo, but exposes the token if an XSS vulnerability exists. In production, I would move to sessions or JWTs in `HttpOnly`, `Secure`, and `SameSite` cookies, with CSRF protection and origin validation.
- The backend validates inputs with `Elysia.t`, restricts collection access by user, and does not return internal database/stack details to the frontend.
- The current rate limiter is in memory, suitable for a local/demo single instance. In multi-instance production, Redis or another shared store would be required.
- Without active OpenAI quota, AI endpoints return metadata-based fallbacks and make the reason clear. With a valid `OPENAI_API_KEY` and active billing, they use the model configured in `OPENAI_MODEL`.

## What I Would Improve With More Time

- Full deployment with frontend on Vercel and backend/Postgres on Railway, Render, or Fly.io.
- Redis cache for NASA/OpenAI and distributed rate limiting.
- PDF export for collections.
- Semantic search with persisted embeddings.
- PostgreSQL integration tests with Testcontainers.
