# Frontend Architecture

### 1 Feature-Sliced Design

Feature-Sliced Design (FSD) se eligió porque impone una dependencia unidireccional entre capas —`app → pages → features → entities → shared`— que previene dependencias circulares y mantiene el código predecible a medida que crece. Cada dominio (search, collection, auth, enrichment, tags) vive en su propia carpeta dentro de `entities/` con sus tipos, API y hooks, lo que permite trabajar en uno sin acoplar el resto. Zustand se usa para estado UI porque es accesible fuera del árbol de React, específicamente para que el interceptor de Axios pueda leer el token de autenticación sin necesidad de un contexto. SWR se prefirió sobre TanStack Query por ser más liviano (< 5 kB) y suficiente para el patrón de stale-while-revalidate más mutación manual que usa la app; no se necesitan queries dependientes complejas ni polling.

### 2. Arquitectura

```
apps/frontend/src/
├── main.tsx                           # Punto de entrada: StrictMode + ThemeProvider + Toaster + App
├── app/
│   ├── App.tsx                        # BrowserRouter + Routes: 4 páginas, guards ProtectedRoute/PublicRoute
│   └── styles/
│       └── globals.css                # Tailwind directives + variables CSS + theming
├── pages/
│   ├── login/ui/LoginPage.tsx         # Página completa de login con formulario, Layout y manejo de errores
│   ├── signup/ui/SignupPage.tsx       # Página completa de registro
│   ├── search/ui/SearchPage.tsx       # Página principal: SearchForm + SearchResults + FilterPanel + CollectionPanel
│   └── not-found/ui/NotFoundPage.tsx  # 404 con enlace de volver
├── features/
│   ├── search/ui/                     # Componentes de interacción de búsqueda
│   │   ├── search-form.tsx            # Input + botón submit, maneja estado local del query
│   │   ├── search-results.tsx         # Grid de resultados con skeletons durante carga
│   │   ├── search-card.tsx            # Card individual con imagen, título, botones de acción
│   │   ├── filter-panel.tsx           # Filtros: media_type, yearStart/yearEnd con debounce y validación
│   │   ├── filter-select.tsx          # Select reutilizable para filtros (media_type)
│   │   ├── enrichment-section.tsx     # Botón "Enriquecer con IA" + visualización de chunks SSE
│   │   ├── save-to-collection-button.tsx # Diálogo de selección de colección + confirmación
│   │   ├── collection-panel.tsx       # Panel lateral de colecciones del usuario
│   │   ├── information.tsx            # Panel informativo (instrucciones, créditos NASA)
│   │   └── options.ts                # Opciones de filtro (enum media_type, traducciones)
│   └── collection/ui/                 # Componentes de interacción de colecciones
│       ├── create-collection-dialog.tsx  # Diálogo de nueva colección con nombre + descripción
│       ├── collection-view.tsx        # Vista detalle de una colección con sus items
│       └── collection-item-card.tsx   # Card de item dentro de colección con tags
├── entities/
│   ├── search/                        # Dominio de búsqueda NASA
│   │   ├── types.ts                  # SearchItem, NasaApiResponse, SearchFilters
│   │   ├── api/search-api.ts         # Llama a GET /api/search, extrae error, retorna items
│   │   └── lib/
│   │       ├── use-search-query.ts   # Hook SWR: key ['search', q, filters, semantic], fetch condicional
│   │       ├── use-search-url-sync.ts # Hook: sincroniza searchParams de URL con estado local + debounce
│   │       └── to-search-item.ts     # Transforma respuesta NASA → SearchItem unificado
│   ├── collection/                    # Dominio de colecciones
│   │   ├── types.ts                  # Collection, CollectionItem
│   │   ├── api/collection-api.ts     # CRUD completo contra /api/collections, extractError
│   │   └── lib/
│   │       ├── use-collections.ts    # Hook SWR key 'collections' + mutate para CRUD
│   │       ├── use-collection-items.ts # Hook SWR key ['collections', id] + mutate
│   │       └── ui-store.ts           # Zustand: selectedCollectionId
│   ├── enrichment/                    # Dominio de enriquecimiento IA
│   │   ├── types.ts                  # EnrichmentState (idle/loading/streaming/complete/error), EnrichmentChunk
│   │   └── lib/use-enrichment.ts     # Hook: fetch POST /api/enrich, ReadableStream, useReducer con 5 estados
│   ├── tags/                          # Dominio de tags IA
│   │   ├── api/tag-api.ts            # POST /api/tags/suggest, extractError
│   │   └── lib/use-tags.ts           # Hook: sugiere tags vía API, toggle selección, PATCH a colección
│   └── session/                       # Dominio de autenticación
│       ├── api/auth-api.ts           # register, login, refresh, logout contra /api/auth
│       └── lib/
│           ├── auth-store.ts          # Zustand: accessToken, refreshToken, user, login/logout actions
│           ├── token-storage.ts       # Persistencia de tokens en localStorage con eventos storage
│           └── types.ts              # AuthStore, LoginCredentials, RegisterData
└── shared/
    ├── api/
    │   └── client.ts                 # Axios instance + interceptors: Bearer token, refresh automático, redirect 401
    ├── config/
    │   └── env.ts                    # VITE_API_URL, validación básica en runtime
    ├── lib/
    │   ├── auth-schemas.ts           # Schemas Zod compartidos para login/register forms
    │   ├── format-date.ts            # Formateo de fechas NASA → legible
    │   ├── use-debounce.ts          # Hook use-debounce genérico
    │   └── utils.ts                 # cn() de tailwind-merge + clsx
    └── ui/                            # Componentes shadcn/ui copiados + componentes de aplicación
        ├── button.tsx                # shadcn button con variantes
            ...
```

### 3. Trade-offs

| Decisión                                           | Ventaja                                                                                                                                            | Desventaja                                                                                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **FSD sobre estructura plana**                     | El origen y responsabilidad de cada archivo es inmediatamente evidente; el crecimiento no desordena un solo directorio                             | Directorios más anidados (p.ej. `features/search/ui/search-form.tsx`) frente a una estructura plana tipo `components/SearchForm.tsx`        |
| **Zustand + SWR frente a TanStack Query**          | SWR es más liviano (<5 kB) y suficiente para stale-while-revalidate + mutate manual; la app no necesita devtools avanzadas ni queries dependientes | Dos fuentes de verdad requieren disciplina: Zustand solo para estado UI, SWR para datos del servidor                                        |
| **SSE con useReducer frente a useSWRSubscription** | Flujo completamente controlable; no re-renderiza fuera de lo necesario; evita warnings de cascade de useSWRSubscription                            | Más boilerplate (5 estados explícitos: idle/loading/streaming/complete/error)                                                               |
| **Fetch nativo para SSE frente a EventSource**     | Soporta POST y headers personalizados (Bearer token); control total sobre método HTTP y headers                                                    | Requiere parser manual de líneas `data:`; `EventSource` no soporta POST ni headers                                                          |
| **Vite proxy en dev + CORS en prod**               | Dev sin CORS gracias al proxy; Vite_API_URL para producción con CORS habilitado                                                                    | Requiere mantener ambas configuraciones sincronizadas, un cambio de puerto en backend necesita actualizar proxy de Vite + URL de producción |
| **shadcn/ui copiado**                              | Control total sobre el código; se pueden modificar sin fork                                                                                        | Sin actualizaciones automáticas upstream, cada mejora de shadcn/ui debe integrarse manualmente                                              |
