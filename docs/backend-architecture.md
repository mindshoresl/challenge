# Backend Architecture

### 1. Express + módulos

Express se eligió por ser minimalista y sin abstracciones opinadas, lo que lo hace ideal para servir endpoints REST y manejar conexiones SSE sin frameworks adicionales. La organización en módulos autocontenidos con capas (routes → controllers → services → model) separa responsabilidades de forma predecible: las rutas definen el contrato HTTP, los controladores orquestan la lógica de cada endpoint, los servicios contienen la lógica de negocio y la capa model abstrae DynamoDB. No se usa un contenedor de DI; las dependencias se importan directamente en cada archivo, siguiendo un patrón de service locator funcional que mantiene la visibilidad explícita. Zod se eligió para validación porque se integra plano con Express y porque genera tipos TypeScript automáticamente desde el esquema, eliminando la duplicación manual.

### 2. Arquitectura

```
apps/backend/src/
├── index.ts                          # Punto de entrada: monta middleware global y monta routers
├── config/
│   ├── env.ts                        # Validación Zod de variables de entorno, exporta objeto `env` tipado
│   └── provider.ts                   # Configura y exporta el proveedor de AI SDK
├── routes/
│   └── health.ts                     # Health check en GET /
├── lib/
│   ├── dynamodb.ts                   # Cliente DynamoDB con helper `dynamoQuery`, `dynamoPut`, etc.
│   ├── redis.ts                      # Cliente Redis ioredis con helper `getOrSetCache`
│   ├── jwt.ts                        # Firma y verificación de JWT (access + refresh)
│   ├── password.ts                   # Hash y comparación con bcrypt
│   ├── tableInit.ts                  # Crea la tabla DynamoDB si no existe (arranque)
│   ├── errorHandler.ts              # Middleware 404 + error handler global (Zod issues incluidos)
│   └── validate.ts                   # Middleware genérico Zod: ejecuta schema.parse en req.body/query
├── middleware/
│   └── rateLimiter.ts               # Rate limiters: apiLimiter (900/15m), authLimiter (10/15m),
│                                      searchLimiter (100/1m), enrichLimiter (20/1m)
└── modules/
    ├── auth/
    │   ├── authRoutes.ts             # POST /auth/register, /auth/login, /auth/refresh, /auth/logout, GET /auth/me
    │   ├── controllers/
    │   │   └── authController.ts     # Orquesta cada endpoint, usa authService, responde con cookie + JSON
    │   ├── middleware/
    │   │   └── authMiddleware.ts     # Bearer JWT guard: decodifica token, inyecta req.userId
    │   ├── model/
    │   │   └── authTypes.ts          # Schemas Zod para register/login/refresh
    │   └── services/
    │       └── authService.ts        # register (hash + createUser + createToken), login (verify + rotate token),
    │                                  refresh (verify + rotate), logout (deleteToken), me (getUser)
    ├── user/
    │   └── model/
    │       ├── userEntity.ts         # DynamoDB: PUT / GET en PK=USER#<id>, SK=METADATA
    │       ├── tokenEntity.ts        # DynamoDB: PUT / GET / DELETE / QUERY en SK=TOKEN#<hash>,
    │                                  LRU de 5 tokens por usuario
    │       └── userTypes.ts          # Interfaces User y Token
    ├── search/
    │   ├── searchRoutes.ts           # GET /search?q=... (protegido)
    │   ├── controllers/
    │   │   └── searchController.ts   # Valida query, llama a searchService, responde con items
    │   ├── model/
    │   │   └── searchTypes.ts        # Schemas Zod para query params + tipos SearchItem, NASAImage
    │   └── services/
    │       └── searchService.ts      # Decide si es semántico o directo: llama a NASA Image API,
    │                                  opcionalmente usa Gemini para estructurar query
    ├── enrichment/
    │   ├── enrichmentRoutes.ts       # POST /enrich (protegido)
    │   ├── controllers/
    │   │   └── enrichmentController.ts # Configura SSE headers, llama a enrichmentService, pipea stream
    │   ├── model/
    │   │   └── enrichmentTypes.ts    # Schemas Zod para body + tipos EnrichmentChunk
    │   └── services/
    │       └── enrichmentService.ts  # Llama a Gemini streamText con el texto de la imagen,
    │                                  cachea en Redis 24h, retorna ReadableStream
    ├── collection/
    │   ├── collectionRoutes.ts       # CRUD: GET/POST /collections, GET/PUT/DELETE /collections/:id,
    │                                  POST/DELETE /collections/:id/items, PATCH .../items/:nasaId/tags
    │   ├── controllers/
    │   │   └── collectionController.ts # Orquesta CRUD, valida params, responde con JSON
    │   ├── model/
    │   │   ├── collectionEntity.ts   # DynamoDB: transactWrite + query para colecciones,
    │                                  paginación con LastEvaluatedKey
    │   ├── collectionItemEntity.ts   # DynamoDB: PUT / DELETE / QUERY items dentro de colección,
    │                                  UpdateCommand para keywords (tags)
    │   └── collectionTypes.ts        # Schemas Zod y tipos Collection, CollectionItem
    │   └── services/
    │       └── collectionService.ts  # Lógica de negocio: named query, límite de 50 colecciones,
    │                                  evita duplicados por nasaId
    └── tags/
        ├── tagRoutes.ts             # POST /tags/suggest (protegido)
        ├── controllers/
        │   └── tagController.ts     # Valida body, llama a tagService, responde con array de tags
        ├── model/
        │   └── tagTypes.ts          # Schemas Zod + tipos TagSuggestion
        └── services/
            └── tagService.ts        # Llama a Gemini generateText con prompt de 5-10 tags en español,
                                     cachea en Redis 1h por hash del contenido
```

### 3. Trade-offs

| Decisión                        | Ventaja                                                                                                             | Desventaja                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sin DI container**            | No hay configuración de contenedor ni decoradores; el flujo de llamadas es completamente trazable en el código      | Mocking en tests más verboso —requiere `vi.mock` o `proxyquire` en lugar de inyectar mocks por constructor                                                     |
| **Redis cache manual**          | Cada servicio define su propia clave y TTL según su dominio (1h tags, 24h enriquecimiento)                          | Sin invalidación relacionada —la caché de enriquecimiento de un item sigue viva hasta expirar aunque el item cambie                                            |
| **SSE con fetch nativo**        | Cero dependencias; control total del parsing del stream                                                             | Sin reconexión automática ante cortes, el usuario debe reintentar manualmente                                                                                  |
| **Gemini para tres propósitos** | Mismo modelo compartido; cada llamada con su prompt y temperatura específicos                                       | Límite de tasa y costo por token compartido; segregar a modelo más barato para tags requeriría cambiar la configuración                                        |
| **Rate limiting por ruta**      | Control granular: `apiLimiter` (900/15m), `authLimiter` (10/15m), `searchLimiter` (100/1m), `enrichLimiter` (20/1m) | Puede ser confuso si el frontend recibe un 429 sin saber qué limiter se activó; centralizar simplificaría diagnóstico pero perdería diferenciación de perfiles |
