import type { ReactNode } from "react";
import type { Collection, SpaceImage } from "../lib/api";
import * as m from "../paraglide/messages.js";
import { EmptyState } from "./EmptyState";

const SKELETON_CARDS = [
  "search-skeleton-1",
  "search-skeleton-2",
  "search-skeleton-3",
  "search-skeleton-4",
  "search-skeleton-5",
  "search-skeleton-6",
];

type ImageGridProps = {
  images: SpaceImage[];
  selectedIds: Set<string>;
  collections: Collection[];
  activeCollectionId: string | undefined;
  aiNotes: Record<string, string>;
  suggestedTags: Record<string, string[]>;
  isLoading: boolean;
  error: string | undefined;
  isAuthenticated: boolean;
  actionError:
    | {
        imageId: string;
        message: string | undefined;
      }
    | undefined;
  enrichingImageId: string | undefined;
  savingImageId: string | undefined;
  suggestingTagsImageId: string | undefined;
  onToggleSelect: (image: SpaceImage) => void;
  onEnrich: (image: SpaceImage) => void;
  onSuggestTags: (image: SpaceImage) => void;
  onAddToCollection: (image: SpaceImage) => void;
};

export function ImageGrid({
  images,
  selectedIds,
  collections,
  activeCollectionId,
  aiNotes,
  suggestedTags,
  isLoading,
  error,
  isAuthenticated,
  actionError,
  enrichingImageId,
  savingImageId,
  suggestingTagsImageId,
  onToggleSelect,
  onEnrich,
  onSuggestTags,
  onAddToCollection,
}: ImageGridProps) {
  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {SKELETON_CARDS.map((key) => (
          <div className="h-96 animate-pulse rounded-4xl bg-white/[0.06]" key={key} />
        ))}
      </div>
    );
  }

  if (error) {
    return <EmptyState title={m.image_nasa_error_title()} description={error} />;
  }

  if (images.length === 0) {
    return <EmptyState title={m.image_empty_title()} description={m.image_empty_description()} />;
  }

  return (
    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {images.map((image) => {
        const selected = selectedIds.has(image.id);
        const aiNote = aiNotes[image.id];
        const tags = suggestedTags[image.id] ?? [];
        const isEnriching = enrichingImageId === image.id;
        const isSaving = savingImageId === image.id;
        const isSuggestingTags = suggestingTagsImageId === image.id;
        const errorMessage = actionError?.imageId === image.id ? actionError.message : undefined;

        return (
          <article
            className="group overflow-hidden rounded-4xl border border-white/10 bg-white/[0.055] shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40"
            key={image.id}
          >
            <div className="relative">
              <img
                className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                src={image.thumbnail_url ?? image.image_url}
                alt={image.title}
                loading="lazy"
              />
              <div className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 text-xs text-cyan-100 backdrop-blur">
                {image.source}
              </div>
              {image.captured_at ? (
                <div className="absolute bottom-4 left-4 rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold text-slate-950">
                  {image.captured_at}
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 p-5">
              <div>
                <h3 className="font-display text-xl leading-tight text-starlight">{image.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                  {image.description ?? m.image_no_description()}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                {image.rover ? <Badge>{m.image_badge_rover({ value: image.rover })}</Badge> : null}
                {image.camera ? (
                  <Badge>{m.image_badge_camera({ value: image.camera })}</Badge>
                ) : null}
                {image.mission ? (
                  <Badge>{m.image_badge_mission({ value: image.mission })}</Badge>
                ) : null}
              </div>

              {aiNote ? (
                <div className="line-clamp-6 whitespace-pre-wrap rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50">
                  {aiNote}
                </div>
              ) : null}

              {tags.length ? (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  className="button-muted"
                  type="button"
                  onClick={() => onToggleSelect(image)}
                >
                  {selected ? m.image_compare_remove() : m.image_compare_add()}
                </button>
                <button
                  className="button-muted"
                  type="button"
                  disabled={!isAuthenticated || isEnriching}
                  onClick={() => onEnrich(image)}
                >
                  {isEnriching ? m.image_enrich_loading() : m.image_enrich_submit()}
                </button>
                <button
                  className="button-muted"
                  type="button"
                  disabled={!isAuthenticated || isSuggestingTags}
                  onClick={() => onSuggestTags(image)}
                >
                  {isSuggestingTags ? m.image_tags_loading() : m.image_tags_submit()}
                </button>
                <button
                  className="button-primary"
                  type="button"
                  disabled={
                    !isAuthenticated || collections.length === 0 || !activeCollectionId || isSaving
                  }
                  onClick={() => onAddToCollection(image)}
                >
                  {isSaving ? m.image_save_loading() : m.image_save_submit()}
                </button>
              </div>

              {errorMessage ? (
                <p className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-200">{errorMessage}</p>
              ) : null}
            </div>
          </article>
        );
      })}
    </section>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1">
      {children}
    </span>
  );
}
