import type { SpaceImage } from "../lib/api";
import * as m from "../paraglide/messages.js";

type TimelineProps = {
  images: SpaceImage[];
};

export function Timeline({ images }: TimelineProps) {
  const dated = images
    .filter((image) => image.captured_at)
    .sort((a, b) => String(a.captured_at).localeCompare(String(b.captured_at)));

  if (dated.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-4xl border border-white/10 bg-black/20 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">{m.timeline_kicker()}</p>
          <h2 className="mt-1 font-display text-2xl text-starlight">{m.timeline_title()}</h2>
        </div>
        <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100">
          {m.timeline_dated_count({ count: dated.length })}
        </span>
      </div>

      <div className="mt-6 flex gap-4 overflow-x-auto pb-3">
        {dated.map((image) => (
          <article
            className="min-w-64 rounded-3xl border border-white/10 bg-white/[0.05] p-3"
            key={`${image.id}-${image.captured_at}`}
          >
            <img
              className="h-32 w-full rounded-2xl object-cover"
              src={image.thumbnail_url ?? image.image_url}
              alt=""
              loading="lazy"
            />
            <p className="mt-3 text-xs font-semibold text-amber-200">{image.captured_at}</p>
            <h3 className="mt-1 line-clamp-2 text-sm text-starlight">{image.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
