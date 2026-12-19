# Órbita

Aplicación web para explorar imágenes espaciales de la NASA, organizarlas en colecciones y enriquecerlas con inteligencia artificial. Responde al reto técnico de MindShore, «Plataforma de Exploración Espacial con IA».

- **Aplicación:** https://challenge-orbita-mindshore.vercel.app
- **Manual de uso:** https://challenge-orbita-mindshore.vercel.app/manual

La aplicación publicada usa planes gratuitos. Tras 15 minutos sin tráfico la API se duerme y la primera petición puede tardar cerca de un minuto; la aplicación lo avisa y reintenta sola.

## Cómo se usa

El [manual](https://challenge-orbita-mindshore.vercel.app/manual) explica paso a paso cómo registrarse, buscar, guardar, comparar, etiquetar, exportar y publicar. En local está en http://localhost:8080/manual.

Buscar, ver el detalle de una imagen y pedir su contexto con IA no requieren cuenta. Para guardar en colecciones, etiquetar, comparar con IA, exportar y publicar hay que registrarse e iniciar sesión.

## Qué incluye

| Pide el reto | Qué hay |
|---|---|
| Búsqueda avanzada | Por texto, misión y años; y, en Marte, por misión (rover), cámara, sol y fecha |
| Colecciones | Varias por persona, con descripción, notas y orden propio |
| Enriquecimiento con IA | Resumen, datos curiosos y contexto histórico de cada imagen |
| Autenticación | Registro, inicio de sesión y colecciones privadas |
| Diferenciadores (mínimo dos) | Comparador, timeline, exportación a PDF, búsqueda por descripción y tags |
| Extra | Exhibición: un recorrido público creado a partir de una colección |

## Instalación y ejecución

### Con Docker

No necesita ninguna clave.

```bash
git clone https://github.com/JoseEnriquez88/challenge.git
cd challenge
docker compose up --build
```

La aplicación queda en http://localhost:8080. Levanta la base de datos, la API y la web, aplica las migraciones y carga el catálogo de la búsqueda por descripción.

Sin clave, la IA responde textos de ejemplo identificados como tales, y la búsqueda por descripción compara palabras, así que conviene escribir en inglés.

### Para desarrollar

Requiere Node 26, pnpm 12 y Docker para la base de datos.

```bash
pnpm install
cp .env.example .env        # solo la primera vez
docker compose up -d db
pnpm build:contracts        # los contratos compartidos que usan la API y la web
pnpm db:migrate
pnpm db:seed
pnpm dev                    # web en http://localhost:5173
```

### Variables de entorno

Solo las usa la API; la web no necesita ninguna. Todas están documentadas en [.env.example](.env.example). Las principales:

| Variable | Para qué |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Conexión de la aplicación y de las migraciones |
| `JWT_SECRET` | Firma de la sesión. Obligatoria en producción |
| `AI_PROVIDER` | `mock` (sin clave) u `openai-compatible` |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_EMBEDDING_MODEL` | Obligatorias con `openai-compatible` |

Para usar Gemini de verdad, crea una clave gratuita en [Google AI Studio](https://aistudio.google.com), ponla en `AI_API_KEY` y cambia `AI_PROVIDER` a `openai-compatible`. No hace falta ninguna clave de la NASA.

### Pruebas

```bash
pnpm check   # lint, tipos, pruebas y build
pnpm e2e     # extremo a extremo, requiere Docker
```

## Arquitectura

```
Navegador ──> Vercel o Nginx (web) ── /api ──> API NestJS ──> PostgreSQL + pgvector
                                                  ├──> NASA y JPL
                                                  └──> Gemini
```

Monorepo de pnpm con tres partes: `apps/web` (React, Vite, Redux Toolkit con RTK Query y Tailwind), `apps/api` (NestJS y Prisma) y `packages/contracts` (esquemas de Zod que validan lo mismo en la API y en los formularios).

La API es un monolito modular con capas: controlador, servicio y repositorio. Solo los servicios externos, la NASA y la IA, tienen puertos y adaptadores, porque son lo que puede cambiar. En la web las importaciones van en un solo sentido (`app`, `pages`, `features`, `shared`) y una funcionalidad no importa a otra: las combina la página. El lint lo comprueba.

Cada patrón entra solo si resuelve un problema: Repository para filtrar siempre por dueño, Adapter y Strategy para que fuentes distintas se vean iguales, Factory para elegir el proveedor de IA, caché y single-flight para no repetir llamadas externas. Se descartaron la arquitectura hexagonal completa, CQRS, los microservicios y un repositorio base genérico, porque agregaban archivos o riesgo sin resolver nada de este proyecto.

## Decisiones técnicas y trade-offs

### La API de rovers de la NASA ya no existe

El reto pide filtrar por fecha, rover, cámara y misión. La API que lo hacía, Mars Rover Photos, fue archivada y responde 404. La otra que cita el enunciado, Image and Video Library, funciona, pero no tiene parámetros de rover ni de cámara.

Se usan dos fuentes detrás de una misma interfaz: la Image and Video Library para texto, misión y años, y los feeds de imágenes crudas de JPL para rover, cámara, sol y fecha. Descarté buscar «curiosity mastcam» como texto, porque no es un filtro real; las copias de la API hechas por terceros, porque dependen de alguien ajeno a la NASA; y copiar el catálogo, porque solo Perseverance supera el millón de imágenes.

**Costo:** los feeds de JPL no tienen documentación oficial y pueden cambiar sin aviso. Por eso hay un adaptador por fuente, validación de cada respuesta, tiempo máximo de espera, caché que se sirve aunque esté vencida si la fuente falla, y pruebas con respuestas reales guardadas.

### Gemini en lugar de OpenAI

El enunciado nombra a OpenAI y sugiere su nivel gratuito. Al empezar el proyecto (diciembre de 2026), OpenAI funcionaba con prepago y un mínimo de 5 dólares, y no encontré créditos gratuitos para cuentas nuevas. El objetivo era costo cero y el enunciado permite «cualquier LLM».

Se usa Gemini, que es gratuito, con el SDK oficial de OpenAI contra su punto de acceso compatible. Solo documentar la integración habría dejado sin demostrar una funcionalidad obligatoria. Claude se descartó porque su API se paga aparte y no ofrece vectores, y el SDK propio de Gemini, porque complicaba el paso a OpenAI.

**Cómo pasar a OpenAI.** Para generar textos se cambian variables de entorno:

| Variable | Gemini | OpenAI |
|---|---|---|
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai/` | `https://api.openai.com/v1` |
| `AI_API_KEY` | Clave de Google AI Studio | Clave de OpenAI |
| `AI_MODEL` | `gemini-3.5-flash-lite` | Un modelo con visión y salida estructurada |
| `AI_EMBEDDING_MODEL` | `gemini-embedding-2` | Un modelo con salida de 768 dimensiones |
| `AI_REASONING_EFFORT` | `low` | Vacío si el modelo no lo admite |

La búsqueda por descripción depende del modelo y necesita además: recalcular el catálogo (`pnpm catalog:build` y `pnpm db:seed`), medir con `pnpm search:eval` y ajustar en el código el umbral de similitud, y revisar el formato del texto que se convierte en vector. **La integración con OpenAI no está probada con una clave real.**

**Costo:** la cuota gratuita es limitada y Google puede usar el contenido para mejorar sus productos. Se envían datos públicos de la NASA, las frases de búsqueda, los tags propios al pedir sugerencias y el nombre de la colección al pedir una exhibición; nunca correos, nombres ni notas. Para cuidar la cuota, cada resultado se guarda y la IA solo se llama cuando alguien lo pide.

### El modelo dejó de responder en producción

Con la generación de contexto ya publicada, `gemini-4-hydrogen` empezó a agotar el tiempo de espera y a devolver 503. Los registros, que guardan modelo, duración y estado sin contenido ni claves, mostraron que el fallo estaba en el proveedor. Se cambió a `gemini-3.5-flash-lite` por variable de entorno, sin tocar código.

### Búsqueda por descripción

La NASA busca palabras en inglés: `sunset mars` encuentra resultados y `atardecer marte`, ninguno. No es viable calcular vectores de todo su archivo, así que se compara el significado sobre un catálogo propio de 1.462 imágenes en PostgreSQL con pgvector. Los vectores vienen calculados en el repositorio, para que instalar no gaste cuota.

Las frases sin sentido también devolvían imágenes. Se midieron las similitudes y el umbral quedó en 0,66.

**Costo:** solo se encuentra lo indexado (el catálogo crece al guardar imágenes), y el margen del umbral es pequeño y depende del modelo.

### Otras decisiones

| Decisión | Por qué | Costo |
|---|---|---|
| React con Vite, no Next.js | Es una aplicación interactiva con la API aparte | Sin renderizado en el servidor |
| REST, no GraphQL | Sin experiencia previa sumaba riesgo sin aportar valor | La web pide recursos fijos |
| PostgreSQL, no MongoDB | Usuarios, colecciones, imágenes y tags son relaciones | Hay que gestionar migraciones |
| Token de 15 minutos en memoria y cookie de renovación que rota | Ningún token largo queda al alcance de un script | Renovar con dos peticiones a la vez exige cuidado |
| PDF generado en la API | Las imágenes de la NASA no se pueden leer desde el navegador (CORS) | Ocupa la API mientras dibuja; máximo 30 imágenes |
| La exhibición pública es una copia | Lo compartido no cambia sin que su autor lo revise | Hay que volver a publicar |
| Límites en memoria, sin Redis | Hay una sola instancia | Se reinician con la API |

### Seguridad

Contraseñas con Argon2id; consultas privadas filtradas por dueño (lo ajeno responde 404); entradas validadas con Zod; límites por IP y por usuario; política de contenido en la web; claves solo en variables de entorno del servidor.

### Pruebas

La API se prueba con Vitest y Supertest, la web con Testing Library y MSW, y los recorridos completos con Playwright y axe, incluida la accesibilidad y el ancho de 360 px. Ninguna prueba llama a la NASA ni a un proveedor de IA.

**Costo:** las pruebas de la API usan repositorios en memoria, para correr sin base de datos; el SQL y las restricciones se comprobaron a mano y con las pruebas de extremo a extremo.

## Despliegue

| Pieza | Servicio | Por qué |
|---|---|---|
| Web | Vercel | Sitio estático; reenvía `/api` a la API, así no hace falta CORS |
| API | Render | Ejecuta la misma imagen de Docker que en local |
| Base de datos | Neon | PostgreSQL con pgvector, sin vencimiento a 30 días |

Las ramas de trabajo se integran en `dev` y se publica al pasar `dev` a `main`: Vercel y Render despliegan solos, y la API aplica las migraciones al arrancar. Descarté el PostgreSQL de Render porque vence a los 30 días y el enlace podría estar roto el día de la revisión.

El primer despliegue falló porque la conexión de las migraciones apuntaba a la base local; se corrigió usando la conexión directa de Neon.

Estado de la API publicada: https://challenge-orbita-mindshore.vercel.app/api/health

## Limitaciones conocidas

- La primera visita puede tardar y la cuota de IA es limitada, por persona o, sin sesión, por dirección IP. Si se agota, lo ya generado sigue visible.
- La búsqueda por descripción trabaja sobre un catálogo propio.
- El PDF incluye la colección aunque haya un filtro por tags.
- La selección del comparador se vacía al recargar la página.
- No hay verificación de correo ni recuperación de contraseña.

## Qué haría con más tiempo

### Español e inglés

Permitiría elegir el idioma de la interfaz. Incluye las pantallas, el manual, los mensajes de validación, los errores de la API y los textos de la IA, que ya se guardan con su idioma.

### Recuperación de contraseña y verificación de correo

Es lo primero que falta para usuarios reales. El plan gratuito de Render bloquea los puertos de correo habituales, así que usaría un servicio de envío por HTTPS, con enlaces de un solo uso y con caducidad.

### Un asistente que arme colecciones

La persona pediría, por ejemplo, «la historia de la exploración lunar». Un agente buscaría en las fuentes de la NASA y en el catálogo, ordenaría las imágenes, explicaría por qué eligió cada una y propondría la colección. Nada se guardaría sin su aprobación.

Sería un solo agente con herramientas (buscar, filtrar y proponer), con un máximo de pasos y dentro de los límites de IA. No usaría varios agentes: añaden coste, demora y puntos de fallo sin resolver aquí nada más.
