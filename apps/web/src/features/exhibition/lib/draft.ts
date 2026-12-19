import {
  type Exhibition,
  type ExhibitionDraft,
  publishExhibitionRequestSchema,
  type PublishExhibitionRequest,
} from '@orbita/contracts';

/** What the person is writing. Texts are kept by image, so reordering does not move them. */
export interface Draft {
  title: string;
  introduction: string;
  aiAssisted: boolean;
  order: string[];
  texts: Partial<Record<string, string>>;
}

export interface DraftErrors {
  title?: string;
  introduction?: string;
  texts: Partial<Record<string, string>>;
}

export const NO_ERRORS: DraftErrors = { texts: {} };

function draftFrom(source: ExhibitionDraft, aiAssisted: boolean): Draft {
  return {
    title: source.title,
    introduction: source.introduction,
    aiAssisted,
    order: source.items.map((item) => item.imageId),
    texts: Object.fromEntries(source.items.map((item) => [item.imageId, item.text])),
  };
}

/** Starts from what is published, or empty to write it by hand. */
export function initialDraft(saved: Exhibition | null): Draft {
  if (saved) return draftFrom(saved, saved.aiAssisted);
  return { title: '', introduction: '', aiAssisted: false, order: [], texts: {} };
}

export function draftFromProposal(proposal: ExhibitionDraft): Draft {
  return draftFrom(proposal, true);
}

/**
 * The collection may have changed since the order was chosen: removed images drop out and
 * new ones go at the end.
 */
export function orderedIds(order: string[], imageIds: string[]): string[] {
  const kept = order.filter((id) => imageIds.includes(id));
  return [...kept, ...imageIds.filter((id) => !kept.includes(id))];
}

/** Swaps the image with its neighbour. */
export function moveId(ids: string[], id: string, step: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const other = ids[from + step];
  if (from < 0 || other === undefined) return ids;

  const moved = [...ids];
  moved[from] = other;
  moved[from + step] = id;
  return moved;
}

/** The request to publish, or what is missing in each field. */
export function readDraft(
  draft: Draft,
  ids: string[],
): { request: PublishExhibitionRequest } | { errors: DraftErrors } {
  const result = publishExhibitionRequestSchema.safeParse({
    title: draft.title,
    introduction: draft.introduction,
    aiAssisted: draft.aiAssisted,
    items: ids.map((imageId) => ({ imageId, text: draft.texts[imageId] ?? '' })),
  });
  if (result.success) return { request: result.data };

  const errors: DraftErrors = { texts: {} };
  for (const { path, message } of result.error.issues) {
    const [field, index] = path;
    if (field === 'title' || field === 'introduction') errors[field] ??= message;
    const imageId = typeof index === 'number' ? ids[index] : undefined;
    if (imageId) errors.texts[imageId] ??= message;
  }
  return { errors };
}
