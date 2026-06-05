# MindShore Space Curator

**Idiomas:** [English](README.md) | [Português (BR)](README.pt-BR.md) | **Español**

Aplicación fullstack para explorar imágenes espaciales de NASA, organizar colecciones personalizadas y enriquecer contenido con IA generativa.

## Stack

- Monorepo: pnpm workspaces, TypeScript, Biome y Vitest.
- Frontend: React 19, TypeScript 6, Vite 8, Tailwind CSS 4, TanStack Query, Zustand, React Hook Form, Zod y Paraglide JS.
- Backend: Node.js 24, Elysia, Elysia.t/TypeBox, Eden Treaty, `@elysia/cors`, `@elysia/bearer`, `@elysia/jwt`, `elysia-rate-limit`, Drizzle ORM, PostgreSQL, `bcryptjs` y OpenAI SDK.
- Base de datos: PostgreSQL con migraciones SQL versionadas.
- DevOps: Docker Compose, Dockerfile multi-stage con `pnpm deploy` y GitHub Actions.

## Funcionalidades

| Requisito | Estado |
| --- | --- |
| Búsqueda avanzada NASA por texto, fecha, rover, cámara y misión | Implementado |
| Búsqueda semántica en lenguaje natural | Implementado |
| Colecciones personalizadas por usuario | Implementado |
| Registro/login con JWT | Implementado |
| Enriquecimiento con IA generativa | Implementado con OpenAI y fallback local |
| Comparador de imágenes | Implementado |
| Timeline interactiva | Implementado |
| Sistema de tags manuales y sugeridos por IA | Implementado |
| Internacionalización pt-BR, español e inglés | Implementado con Paraglide JS |
| Tests frontend/backend | Implementado |
| Docker Compose | Implementado |

## Arquitectura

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
  User[Usuario]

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
  NasaModule -->|interpreta búsqueda natural| OpenAI
  AiModule -->|genera contenido| OpenAI
  AiModule -->|usa metadatos como fallback| Nasa
```

Todos los workspaces viven en `packages/*`, siguiendo el patrón de monorepo de pnpm usado por el build de Docker. `api` y `web` son las aplicaciones desplegables.

El backend está organizado por módulos de feature. Cada módulo mantiene cerca sus rutas Elysia, schemas `Elysia.t`, reglas de negocio y acceso a datos.

El frontend consume la API con Eden Treaty:

```txt
Elysia routes + Elysia.t -> type App -> Eden Treaty -> frontend tipado
```

Esto evita duplicar un paquete de contratos. El frontend importa el tipo de la aplicación desde `@mindshore/api/app` y los tipos de respuesta expuestos por la API en `@mindshore/api/types`.

La internacionalización usa Paraglide JS con `project.inlang` y `messages/*` en la raíz del monorepo. Vite compila los mensajes hacia `packages/web/src/paraglide` mediante `paraglideVitePlugin`; el código generado no se commitea.

## Requisitos locales

En CachyOS/Arch:

```bash
sudo pacman -Syu
sudo pacman -S --needed nodejs npm pnpm docker docker-compose postgresql
```

El proyecto está preparado para Node `24.x` y pnpm `11.x`.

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

Compose levanta:

- `postgres` en `localhost:5432`
- `api` en `localhost:8080`
- `web` en `localhost:5173`

El Dockerfile queda en la raíz y usa targets separados para `api` y `web`. La imagen de API sigue la receta de monorepo de pnpm con `pnpm deploy --prod`, copiando solo el paquete de API, migraciones y dependencias de producción necesarias.

En Docker, Compose sobrescribe el `DATABASE_URL` de la API para usar el hostname interno `postgres`. Para ejecutar localmente fuera de Compose, usa el valor de `.env.example`, apuntando a `localhost`.

## Variables de entorno

Ver [.env.example](.env.example).

- `DATABASE_URL`: conexión PostgreSQL.
- `JWT_SECRET`: secreto fuerte para firmar tokens.
- `NASA_API_KEY`: clave gratuita de NASA. `DEMO_KEY` funciona para desarrollo, pero puede devolver `429`.
- `OPENAI_API_KEY`: opcional. Sin clave, la API devuelve resúmenes/tags determinísticos para mantener el flujo testeable.
- `OPENAI_MODEL`: modelo usado en las llamadas de IA. El default es `gpt-5-mini`.
- `VITE_API_URL`: origen de la API usado por el frontend.

## Scripts

```bash
pnpm dev          # web + api
pnpm dev:web      # solo frontend
pnpm dev:api      # solo backend
pnpm db:migrate   # aplica migraciones SQL
pnpm lint         # Biome en todos los proyectos
pnpm check        # typecheck de API + build/typecheck del web
pnpm test         # Vitest en api y web
pnpm build        # typecheck API + build frontend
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

## Decisiones técnicas

- Elysia fue elegido para reducir boilerplate y mantener validación, tipos y contrato HTTP cerca de cada ruta.
- Eden Treaty reemplaza un cliente manual y schemas compartidos grandes, manteniendo type safety end-to-end.
- Drizzle fue elegido sobre Prisma por ser más liviano, SQL-like y explícito.
- El proyecto empezó con Rsbuild, pero se migró a Vite para usar la integración oficial de Paraglide con `paraglideVitePlugin`, manteniendo HMR simple y mensajes tree-shakable.
- Paraglide JS fue elegido para i18n porque compila mensajes en funciones ESM tipadas y tree-shakable, evitando diccionarios runtime grandes. https://paraglidejs.com/benchmark
- `pnpm deploy` fue adoptado en Docker para evitar llevar todo el workspace a la imagen final de API.
- El backend usa dos proveedores NASA: Mars Rover Photos para filtros de rover/cámara y NASA Image and Video Library como búsqueda general y fallback.
- La búsqueda semántica usa OpenAI cuando hay clave y heurísticas locales cuando no, manteniendo la feature testeable sin costo obligatorio.
- La exploración de imágenes permanece pública; el login se exige para colecciones, IA, comparación y tags, aislando datos por usuario.
- El rate limiting en memoria protege endpoints que llaman NASA/OpenAI. En producción, Redis sería la evolución natural.

## Seguridad y trade-offs

- Los secrets quedan solo en el backend y no se exponen al bundle web. El frontend recibe únicamente `VITE_API_URL`.
- Los JWT se envían por header `Authorization: Bearer` y se persisten en `localStorage` para simplificar la entrega del challenge. Esto evita complejidad de cookies/CSRF en la demo, pero expone el token si existe una vulnerabilidad XSS. En producción, migraría a sesiones o JWT en cookies `HttpOnly`, `Secure` y `SameSite`, con protección CSRF y validación de origen.
- El backend valida entradas con `Elysia.t`, restringe el acceso a colecciones por usuario y no devuelve detalles internos de base/stack al frontend.
- El rate limiting actual es en memoria, adecuado para una instancia local/demo. En producción multi-instancia, Redis u otro storage compartido sería necesario.
- Sin cuota activa de OpenAI, los endpoints de IA devuelven fallbacks basados en metadatos y dejan claro el motivo. Con `OPENAI_API_KEY` válida y billing activo, usan el modelo configurado en `OPENAI_MODEL`.

## Qué mejoraría con más tiempo

- Deploy completo con frontend en Vercel y backend/Postgres en Railway, Render o Fly.io.
- Cache Redis para NASA/OpenAI y rate limiting distribuido.
- Exportación PDF de colecciones.
- Búsqueda semántica con embeddings persistidos.
- Tests de integración con Testcontainers para PostgreSQL.
