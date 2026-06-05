# MindShore Space Curator

**Idiomas:** [English](README.md) | **Português (BR)** | [Español](README.es.md)

Aplicação fullstack para explorar imagens espaciais da NASA, organizar coleções personalizadas e enriquecer conteúdo com IA generativa.

## Stack

- Monorepo: pnpm workspaces, TypeScript, Biome e Vitest.
- Frontend: React 19, TypeScript 6, Vite 8, Tailwind CSS 4, TanStack Query, Zustand, React Hook Form, Zod e Paraglide JS.
- Backend: Node.js 24, Elysia, Elysia.t/TypeBox, Eden Treaty, `@elysia/cors`, `@elysia/bearer`, `@elysia/jwt`, `elysia-rate-limit`, Drizzle ORM, PostgreSQL, `bcryptjs` e OpenAI SDK.
- Banco: PostgreSQL com migrations SQL versionadas.
- DevOps: Docker Compose, Docker multi-stage com `pnpm deploy` e GitHub Actions.

## Funcionalidades

| Requisito | Status |
| --- | --- |
| Busca avançada NASA por texto, data, rover, câmera e missão | Implementado |
| Busca semântica por linguagem natural | Implementado |
| Coleções personalizadas por usuário | Implementado |
| Registro/login com JWT | Implementado |
| Enriquecimento com IA generativa | Implementado com OpenAI e fallback local |
| Comparador de imagens | Implementado |
| Timeline interativa | Implementado |
| Sistema de tags manuais e sugeridas por IA | Implementado |
| Internacionalização pt-BR, espanhol e inglês | Implementado com Paraglide JS |
| Testes frontend/backend | Implementado |
| Docker Compose | Implementado |

## Arquitetura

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
  User[Usuário]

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
  Eden -->|REST tipado| Api

  Api --> Auth
  Api --> NasaModule
  Api --> AiModule
  Api --> Collections
  Api --> RateLimit

  Auth --> Drizzle
  Collections --> Drizzle
  Drizzle --> Postgres

  NasaModule --> Nasa
  NasaModule -->|interpreta busca natural| OpenAI
  AiModule -->|gera conteúdo| OpenAI
  AiModule -->|usa metadados como fallback| Nasa
```

Todos os workspaces ficam em `packages/*`, seguindo o padrão do exemplo de monorepo do pnpm para Docker. `api` e `web` são os apps deployáveis.

O backend usa módulos por feature. Cada módulo concentra rotas Elysia, schemas `Elysia.t`, regras de negócio e acesso a dados quando necessário.

O frontend consome a API com Eden Treaty:

```txt
Elysia routes + Elysia.t -> type App -> Eden Treaty -> frontend tipado
```

Isso evita um pacote de contratos duplicados. O frontend importa o tipo da aplicação por `@mindshore/api/app` e os tipos de resposta expostos pela própria API em `@mindshore/api/types`.

A internacionalização usa Paraglide JS com `project.inlang` e `messages/*` no root do monorepo. O Vite compila as mensagens para `packages/web/src/paraglide` via `paraglideVitePlugin`, sem commitar código gerado.

## Requisitos locais

No CachyOS/Arch:

```bash
sudo pacman -Syu
sudo pacman -S --needed nodejs npm pnpm docker docker-compose postgresql
```

Este projeto foi preparado com Node `24.x` e pnpm `11.x`.

## Setup rápido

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

O Compose sobe:

- `postgres` em `localhost:5432`
- `api` em `localhost:8080`
- `web` em `localhost:5173`

O Dockerfile fica na raiz e usa targets separados para `api` e `web`. A imagem da API segue a receita de monorepo do pnpm com `pnpm deploy --prod`, copiando apenas o pacote da API, migrations e dependências de produção necessárias.

No Docker, o `DATABASE_URL` da API é sobrescrito pelo Compose para usar o hostname interno `postgres`. Para rodar localmente fora do Compose, use o valor de `.env.example`, apontando para `localhost`.

## Variáveis de ambiente

Veja [.env.example](.env.example).

- `DATABASE_URL`: conexão PostgreSQL.
- `JWT_SECRET`: segredo forte para assinar tokens.
- `NASA_API_KEY`: chave gratuita da NASA. `DEMO_KEY` funciona para desenvolvimento, mas pode retornar `429`.
- `OPENAI_API_KEY`: opcional. Sem chave, a API retorna resumo/tags determinísticos para manter o fluxo testável.
- `OPENAI_MODEL`: modelo usado nas chamadas de IA. O default é `gpt-5-mini`.
- `VITE_API_URL`: origem da API usada pelo frontend.

## Scripts

```bash
pnpm dev          # web + api
pnpm dev:web      # apenas frontend
pnpm dev:api      # apenas backend
pnpm db:migrate   # aplica migrations SQL
pnpm lint         # Biome em todos os projetos
pnpm check        # typecheck da API + build/typecheck do web
pnpm test         # Vitest em api e web
pnpm build        # typecheck api + build frontend
```

## API principal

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

## Decisões técnicas

- Elysia foi escolhido para reduzir boilerplate e manter validação, tipos e contrato HTTP próximos da rota.
- Eden Treaty substitui client manual e schemas compartilhados grandes, mantendo type safety ponta a ponta.
- Drizzle foi escolhido no lugar de Prisma por ser mais leve, SQL-like e explícito.
- Começamos com Rsbuild pela performance, mas alteramos para Vite para usar a integração oficial do Paraglide via `paraglideVitePlugin`, mantendo HMR simples e tree-shaking das mensagens.
- Paraglide JS foi escolhido para i18n por compilar mensagens em funções ESM tipadas e tree-shakable, evitando dicionários runtime grandes. https://paraglidejs.com/benchmark
- `pnpm deploy` foi adotado no Docker para evitar levar o workspace inteiro para a imagem final da API.
- O backend usa dois provedores NASA: Mars Rover Photos para filtros de rover/câmera e NASA Image and Video Library como busca geral e fallback.
- A busca semântica usa OpenAI quando há chave e heurísticas locais quando não há, mantendo a feature testável sem custo obrigatório.
- O frontend permanece público para exploração; login é exigido para coleções, IA, comparação e tags, isolando dados por usuário.
- O rate limiting em memória protege endpoints que chamam NASA/OpenAI. Em produção, Redis seria a evolução natural.

## Segurança e trade-offs

- Secrets ficam apenas no backend e não são expostos ao bundle web. O frontend recebe somente `VITE_API_URL`.
- JWTs são enviados via header `Authorization: Bearer` e persistidos em `localStorage` para simplificar a entrega do challenge. Isso evita complexidade de cookies/CSRF na demo, mas expõe o token se existir uma vulnerabilidade XSS. Em produção, eu migraria para sessões ou JWTs em cookies `HttpOnly`, `Secure` e `SameSite`, com proteção CSRF e validação de origem.
- O backend valida entradas com `Elysia.t`, restringe acesso por usuário nas coleções e não retorna detalhes internos de banco/stack para o frontend.
- O rate limiting atual é em memória, adequado para uma instância local/demo. Em produção multi-instância, Redis ou outro storage compartilhado seria necessário.
- Sem quota ativa da OpenAI, os endpoints de IA retornam fallback por metadados e deixam claro o motivo. Com `OPENAI_API_KEY` válida e billing ativo, usam o modelo configurado em `OPENAI_MODEL`.

## O que eu faria com mais tempo

- Deploy completo com frontend na Vercel e backend/Postgres em Railway, Render ou Fly.io.
- Cache Redis para NASA/OpenAI e rate limiting distribuído.
- Exportação PDF das coleções.
- Busca semântica com embeddings persistidos.
- Testes de integração com Testcontainers para PostgreSQL.
