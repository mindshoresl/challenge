import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { SearchInput } from "../lib/schemas";
import { createSearchSchema } from "../lib/schemas";
import * as m from "../paraglide/messages.js";

type SearchPanelProps = {
  isLoading: boolean;
  onSearch: (input: SearchInput) => void;
  onSemanticSearch: (prompt: string) => Promise<void>;
};

export function SearchPanel({ isLoading, onSearch, onSemanticSearch }: SearchPanelProps) {
  const [semanticPrompt, setSemanticPrompt] = useState("");

  const form = useForm<SearchInput>({
    resolver: zodResolver(createSearchSchema()),
    defaultValues: {
      q: "mars curiosity",
    },
  });

  return (
    <section className="rounded-4xl border border-cyan-300/20 bg-white/[0.06] p-5 backdrop-blur-xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-amber-200">{m.search_kicker()}</p>
          <h2 className="mt-2 font-display text-3xl text-starlight">{m.search_title()}</h2>
        </div>
        <p className="max-w-lg text-sm leading-6 text-slate-400">{m.search_description()}</p>
      </div>

      <form className="mt-6 grid gap-4 lg:grid-cols-6" onSubmit={form.handleSubmit(onSearch)}>
        <label className="grid gap-2 text-sm text-slate-300 lg:col-span-2">
          {m.search_text_label()}
          <input
            className="field"
            placeholder={m.search_text_placeholder()}
            {...form.register("q")}
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-300">
          {m.search_start_date()}
          <input className="field" type="date" {...form.register("date_from")} />
        </label>

        <label className="grid gap-2 text-sm text-slate-300">
          {m.search_end_date()}
          <input className="field" type="date" {...form.register("date_to")} />
        </label>

        <label className="grid gap-2 text-sm text-slate-300">
          {m.search_rover_label()}
          <input
            className="field"
            placeholder={m.search_rover_placeholder()}
            {...form.register("rover")}
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-300">
          {m.search_camera_label()}
          <input
            className="field"
            placeholder={m.search_camera_placeholder()}
            {...form.register("camera")}
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-300 lg:col-span-2">
          {m.search_mission_label()}
          <input
            className="field"
            placeholder={m.search_mission_placeholder()}
            {...form.register("mission")}
          />
        </label>

        <button
          className="button-primary lg:col-span-4 lg:self-end"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? m.search_loading() : m.search_submit()}
        </button>
      </form>

      <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-black/15 p-4">
        <p className="text-xs uppercase tracking-[0.28em] text-cyan-200">{m.semantic_kicker()}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            className="field"
            placeholder={m.semantic_placeholder()}
            value={semanticPrompt}
            onChange={(event) => setSemanticPrompt(event.target.value)}
          />
          <button
            className="button-secondary min-w-48"
            type="button"
            disabled={isLoading || semanticPrompt.trim().length < 3}
            onClick={() => {
              void onSemanticSearch(semanticPrompt).catch(() => undefined);
            }}
          >
            {m.semantic_submit()}
          </button>
        </div>
      </div>
    </section>
  );
}
