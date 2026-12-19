import {
  type CollectionDetail,
  type EnrichmentContent,
  MAX_EXPORT_IMAGES,
  type NasaImage,
  ROVER_CAMERAS,
  ROVER_NAMES,
} from '@orbita/contracts';

/** NASA descriptions can run for pages: the sheet keeps the start and links to the original. */
export const MAX_DESCRIPTION_LENGTH = 1200;

export interface ExportSheet {
  imageId: string;
  title: string;
  facts: { label: string; value: string }[];
  description: string | null;
  note: string | null;
  ai: EnrichmentContent | null;
  originalUrl: string;
  /** Data URL, or `null` when the image could not be downloaded. */
  picture: string | null;
}

export interface ExportDocument {
  name: string;
  description: string;
  createdAt: string;
  imageCount: number;
  sheets: ExportSheet[];
}

interface ExportSources {
  collection: CollectionDetail;
  /** By image id. Empty when the AI texts were not asked for. */
  enrichments: Map<string, EnrichmentContent>;
  /** In the order of `exportedItems`. */
  pictures: (string | null)[];
  includeNotes: boolean;
  now: Date;
}

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

/** The first ones in the order of the collection. */
export function exportedItems(collection: CollectionDetail): CollectionDetail['items'] {
  return collection.items.slice(0, MAX_EXPORT_IMAGES);
}

export function buildExportDocument({
  collection,
  enrichments,
  pictures,
  includeNotes,
  now,
}: ExportSources): ExportDocument {
  return {
    name: collection.name,
    description: collection.description,
    createdAt: dateFormat.format(now),
    imageCount: collection.imageCount,
    sheets: exportedItems(collection).map(({ image, note }, index) => ({
      imageId: image.id,
      title: image.title,
      facts: factsOf(image),
      description: image.description && shorten(image.description),
      note: includeNotes && note ? note : null,
      ai: enrichments.get(image.id) ?? null,
      originalUrl: image.originalUrl,
      picture: pictures[index] ?? null,
    })),
  };
}

function factsOf(image: NasaImage): ExportSheet['facts'] {
  const { rover, camera, mission, takenAt, credit } = image;
  const facts = {
    Fecha: takenAt && dateFormat.format(new Date(takenAt)),
    Misión: mission,
    Rover: rover && ROVER_NAMES[rover],
    Cámara: rover
      ? (ROVER_CAMERAS[rover].find((item) => item.id === camera)?.name ?? camera)
      : camera,
    Crédito: credit ?? 'NASA',
  };

  return Object.entries(facts).flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

function shorten(text: string): string {
  if (text.length <= MAX_DESCRIPTION_LENGTH) return text;

  return `${text.slice(0, MAX_DESCRIPTION_LENGTH).trimEnd()}…`;
}
