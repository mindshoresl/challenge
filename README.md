# NASA Image Search

Buscador de imágenes de la NASA con autenticación,
colecciones, enriquecimiento con IA y búsqueda semántica.

## Stack

- **Backend:** Express + DynamoDB (single-table) + Redis + Vercel AI SDK v4
- **Frontend:** React + Vite + shadcn/ui + SWR + Zustand
- **IA:** Gemini para enriquecimiento, búsqueda semántica y sugerencia de tags

## Instalación y ejecución

### Requisitos

- Node.js 20+
- pnpm
- Cuenta de Google AI Studio para API key de Gemini o OpenAI

### Servicios locales

```bash
docker compose up -d    # DynamoDB Local (:8000), DynamoDB Admin (:8001) y Redis (:6379)
```

### Variables de entorno

Backend (`apps/backend/.env`):

```
PORT=3000
NODE_ENV=development
DYNAMODB_TABLE=nasa-images
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=tu-secreto-access
JWT_REFRESH_SECRET=tu-secreto-refresh
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
GOOGLE_GENERATIVE_AI_API_KEY=tu-api-key-gemini
OPENAI_API_KEY=tu-api-key-openai
```

Frontend (`apps/frontend/.env`):

```
VITE_API_URL=http://localhost:3000  # Solo producción; dev usa proxy Vite
```

### Desarrollo

```bash
pnpm install
pnpm dev        # Backend en :3000 + Frontend en :5173 concurrentemente
```

Frontend en dev usa proxy Vite: `/api` → `http://localhost:3000`.

### Producción

```bash
pnpm build
pnpm start      # backend (dist/) + frontend (vite preview)
```

### Tests

```bash
pnpm test
```

## Decisiones técnicas y trade-offs

| Decisión                         | Por qué                                                                                                                                             | Trade-off                                                                                                                                                                                                                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **IA on-demand (botón)**         | Evita costo y latencia en cada card abierta; SSE streaming muestra progreso en tiempo real                                                          | Sin prefetch ni caché preventiva; el usuario espera activamente cada vez que solicita enriquecimiento o tags                                                                                                                                                                                      |
| **Infraestructura local vs AWS** | `docker compose up -d` levanta DynamoDB Local + Redis sin cuentas AWS ni costos. Las vars `DYNAMODB_ENDPOINT` y `REDIS_URL` tienen defaults locales | Para producción real: DynamoDB requiere cambiar `endpoint` (eliminarlo o apuntar a AWS) y usar credenciales reales (env vars `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY` o IAM role); Redis requiere apuntar `REDIS_URL` a ElastiCache. Ambas configuraciones se cambian vía env sin tocar código |
| **Gemini con Vercel AI SDK**     | Gemini se eligió por facilidad personal (sin costo, API key simple). Vercel AI SDK v4 abstrae el proveedor                                          | Migrar a OpenAI, Anthropic u otro modelo solo requiere agregar la API key en `.env` y cambiar en `apps/backend/src/config/provider.ts` la línea `const model = google('...')` por `const model = openai('...')` el resto del código no se toca                                                    |

## Qué haría con más tiempo

- **Paginación real.** El componente `pagination.tsx` existe pero no está integrado.
- **Tests.** Solo hay 2 tests. Agregaría tests unitarios para servicios.
- **Optimistic UI.** Al agregar o quitar items de colecciones, actualizaría la UI inmediatamente y revertiría en caso de error, en lugar de esperar confirmación del servidor, por tiempo me queda pendiente.
- **Invalidación de caché relacionada.** Si un item se actualiza, invalidar su caché de enriquecimiento en Redis en lugar de esperar expiración por TTL.
- **CI/CD.** GitHub Actions para lint, typecheck, tests y deploy automático.
- **Modo offline.** Service worker para cachear búsquedas recientes y permitir navegación sin conexión.
