import type { SpaceImage } from "../lib/api";
import * as m from "../paraglide/messages.js";
import { EmptyState } from "./EmptyState";

type ComparatorProps = {
  images: SpaceImage[];
  analysis: string | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | undefined;
  onCompare: () => void;
  onClear: () => void;
};

export function Comparator({
  images,
  analysis,
  isLoading,
  isAuthenticated,
  error,
  onCompare,
  onClear,
}: ComparatorProps) {
  if (images.length === 0) {
    return (
      <EmptyState
        title={m.comparator_empty_title()}
        description={m.comparator_empty_description()}
      />
    );
  }

  return (
    <section className="rounded-4xl border border-white/10 bg-black/25 p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-amber-200">
            {m.comparator_kicker()}
          </p>
          <h2 className="mt-1 font-display text-2xl text-starlight">
            {m.comparator_selected_count({ count: images.length })}
          </h2>
        </div>
        <div className="flex gap-2">
          <button className="button-muted" type="button" onClick={onClear}>
            {m.comparator_clear()}
          </button>
          <button
            className="button-primary"
            type="button"
            disabled={!isAuthenticated || images.length < 2 || isLoading}
            onClick={onCompare}
          >
            {isLoading ? m.comparator_loading() : m.comparator_submit()}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {images.map((image) => (
          <article className="rounded-3xl bg-white/[0.06] p-3" key={image.id}>
            <img
              className="h-40 w-full rounded-2xl object-cover"
              src={image.thumbnail_url ?? image.image_url}
              alt={image.title}
            />
            <p className="mt-3 line-clamp-2 text-sm text-starlight">{image.title}</p>
          </article>
        ))}
      </div>

      {analysis ? (
        <div className="mt-5 whitespace-pre-wrap rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-5 text-sm leading-7 text-cyan-50">
          {analysis}
        </div>
      ) : null}

      {error ? (
        <p className="mt-5 rounded-2xl bg-red-500/10 p-3 text-sm text-red-200">{error}</p>
      ) : null}
    </section>
  );
}
