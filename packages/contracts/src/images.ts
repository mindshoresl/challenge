import { z } from 'zod';

export const imageSourceSchema = z.enum(['LIBRARY', 'MARS_RAW']);
export const searchModeSchema = z.enum(['library', 'mars']);
export const roverSchema = z.enum(['curiosity', 'perseverance']);

/** Each rover belongs to one NASA mission, so choosing a rover also chooses the mission. */
export const ROVER_MISSIONS = {
  curiosity: 'Mars Science Laboratory',
  perseverance: 'Mars 2020',
} as const satisfies Record<z.infer<typeof roverSchema>, string>;

export const ROVER_NAMES = {
  curiosity: 'Curiosity',
  perseverance: 'Perseverance',
} as const satisfies Record<z.infer<typeof roverSchema>, string>;

/** Camera codes are the ones each JPL feed expects, checked on 2026-12-16. */
export const ROVER_CAMERAS = {
  curiosity: [
    { id: 'MAST_LEFT', name: 'Mastcam izquierda' },
    { id: 'MAST_RIGHT', name: 'Mastcam derecha' },
    { id: 'NAV_LEFT_B', name: 'Navegación izquierda' },
    { id: 'NAV_RIGHT_B', name: 'Navegación derecha' },
    { id: 'MAHLI', name: 'MAHLI (cámara del brazo)' },
    { id: 'MARDI', name: 'MARDI (cámara de descenso)' },
    { id: 'CHEMCAM_RMI', name: 'ChemCam (microimágenes)' },
    { id: 'FHAZ_LEFT_B', name: 'Obstáculos delantera izquierda' },
    { id: 'FHAZ_RIGHT_B', name: 'Obstáculos delantera derecha' },
    { id: 'RHAZ_LEFT_B', name: 'Obstáculos trasera izquierda' },
    { id: 'RHAZ_RIGHT_B', name: 'Obstáculos trasera derecha' },
  ],
  perseverance: [
    { id: 'MCZ_LEFT', name: 'Mastcam-Z izquierda' },
    { id: 'MCZ_RIGHT', name: 'Mastcam-Z derecha' },
    { id: 'NAVCAM_LEFT', name: 'Navegación izquierda' },
    { id: 'NAVCAM_RIGHT', name: 'Navegación derecha' },
    { id: 'FRONT_HAZCAM_LEFT_A', name: 'Obstáculos delantera izquierda' },
    { id: 'FRONT_HAZCAM_RIGHT_A', name: 'Obstáculos delantera derecha' },
    { id: 'SHERLOC_WATSON', name: 'SHERLOC WATSON' },
    { id: 'SHERLOC_ACI', name: 'SHERLOC ACI' },
    { id: 'SUPERCAM_RMI', name: 'SuperCam (microimágenes)' },
    { id: 'PIXL_MCC', name: 'PIXL (microcámara)' },
    { id: 'SKYCAM', name: 'SkyCam' },
  ],
} as const satisfies Record<z.infer<typeof roverSchema>, readonly { id: string; name: string }[]>;

export const DEFAULT_PAGE_SIZE = 24;
export const MAX_PAGE_SIZE = 48;
/** The Image Library rejects anything past its first 10,000 results. */
export const LIBRARY_MAX_RESULTS = 10_000;
/** Longest text of a search in the Image Library. */
export const LIBRARY_QUERY_MAX_LENGTH = 100;

const LIBRARY_ONLY = ['q', 'mission', 'yearFrom', 'yearTo'] as const;
const MARS_ONLY = ['rover', 'camera', 'dateFrom', 'dateTo', 'sol'] as const;

const yearSchema = z.coerce
  .number()
  .int('El año debe ser un número entero')
  .min(1900, 'El año debe ser 1900 o posterior')
  .max(2100, 'El año debe ser 2100 o anterior');

const dateSchema = z.iso.date('Escribe una fecha con formato AAAA-MM-DD');

/** Query of `GET /images/search`. Values arrive as strings from the URL. */
export const imageSearchQuerySchema = z
  .strictObject(
    {
      mode: searchModeSchema.default('library'),
      q: z
        .string()
        .trim()
        .min(1)
        .max(
          LIBRARY_QUERY_MAX_LENGTH,
          `La búsqueda admite hasta ${LIBRARY_QUERY_MAX_LENGTH} caracteres`,
        )
        .optional(),
      mission: z.string().min(1).max(50).optional(),
      yearFrom: yearSchema.optional(),
      yearTo: yearSchema.optional(),
      rover: roverSchema.optional(),
      camera: z.string().min(1).max(50).optional(),
      dateFrom: dateSchema.optional(),
      dateTo: dateSchema.optional(),
      sol: z.coerce
        .number()
        .int('El sol debe ser un número entero')
        .min(0, 'El sol no puede ser negativo')
        .max(100_000, 'El sol es demasiado grande')
        .optional(),
      page: z.coerce.number().int().min(1, 'La primera página es la 1').default(1),
      pageSize: z.coerce
        .number()
        .int()
        .min(1)
        .max(MAX_PAGE_SIZE, `Se admiten hasta ${MAX_PAGE_SIZE} resultados por página`)
        .default(DEFAULT_PAGE_SIZE),
    },
    { error: 'La búsqueda tiene parámetros desconocidos' },
  )
  .superRefine((query, context) => {
    const reject = (path: string, message: string) =>
      context.addIssue({ code: 'custom', path: [path], message });

    const forbidden = query.mode === 'library' ? MARS_ONLY : LIBRARY_ONLY;
    const modeName = query.mode === 'library' ? 'Archivo NASA' : 'Rovers en Marte';
    for (const field of forbidden) {
      if (query[field] !== undefined) {
        reject(field, `Este filtro no está disponible en el modo ${modeName}`);
      }
    }

    if (query.mode === 'library') {
      if (query.yearFrom && query.yearTo && query.yearFrom > query.yearTo) {
        reject('yearTo', 'El año final no puede ser anterior al inicial');
      }
      if (query.page * query.pageSize > LIBRARY_MAX_RESULTS) {
        reject('page', 'El Archivo NASA no permite ver más allá de los 10.000 resultados');
      }
      return;
    }

    if (!query.rover) {
      reject('rover', 'Elige un rover');
    } else if (
      query.camera &&
      !ROVER_CAMERAS[query.rover].some((camera) => camera.id === query.camera)
    ) {
      reject('camera', 'El rover elegido no tiene esa cámara');
    }
    if (query.sol !== undefined && (query.dateFrom || query.dateTo)) {
      reject('sol', 'Filtra por sol o por fechas, no por ambos');
    }
    if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo) {
      reject('dateTo', 'La fecha final no puede ser anterior a la inicial');
    }
  });

/** An image id as it arrives in a request. */
export const imageIdSchema = z.string().min(1).max(100);

export const imageSchema = z.object({
  id: z.string(),
  source: imageSourceSchema,
  sourceId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  takenAt: z.iso.datetime().nullable(),
  mission: z.string().nullable(),
  rover: roverSchema.nullable(),
  camera: z.string().nullable(),
  sol: z.number().int().nullable(),
  thumbUrl: z.string(),
  mediumUrl: z.string(),
  originalUrl: z.string(),
  credit: z.string().nullable(),
  keywords: z.array(z.string()),
  /** The user's collections that hold this image. Only present when there is a session. */
  collectionIds: z.array(z.string()).optional(),
});

export const imageSearchResponseSchema = z.object({
  items: z.array(imageSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
  /** True when NASA failed and these results come from an expired cache entry. */
  stale: z.boolean(),
});

const filterOptionSchema = z.object({ id: z.string(), name: z.string() });

export const imageFiltersResponseSchema = z.object({
  rovers: z.array(
    z.object({ id: roverSchema, name: z.string(), cameras: z.array(filterOptionSchema) }),
  ),
  missions: z.array(filterOptionSchema),
});

export type ImageSourceName = z.infer<typeof imageSourceSchema>;
export type SearchMode = z.infer<typeof searchModeSchema>;
export type Rover = z.infer<typeof roverSchema>;
export type ImageSearchQuery = z.infer<typeof imageSearchQuerySchema>;
export type NasaImage = z.infer<typeof imageSchema>;
export type ImageSearchResponse = z.infer<typeof imageSearchResponseSchema>;
export type ImageFiltersResponse = z.infer<typeof imageFiltersResponseSchema>;
