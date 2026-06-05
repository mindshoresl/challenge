import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { Collection, CollectionItem } from "../lib/api";
import { type CollectionInput, createCollectionSchema } from "../lib/schemas";
import * as m from "../paraglide/messages.js";
import { EmptyState } from "./EmptyState";

type CollectionsPanelProps = {
    collections: Collection[];
    items: CollectionItem[];
    activeCollectionId: string | undefined;
    isAuthenticated: boolean;
    isLoading: boolean;
    onCreate: (input: CollectionInput) => Promise<void>;
    onSelect: (collectionId: string) => void;
    onAddTag: (itemId: string, tag: string) => Promise<void>;
};

export function CollectionsPanel({
    collections,
    items,
    activeCollectionId,
    isAuthenticated,
    isLoading,
    onCreate,
    onSelect,
    onAddTag,
}: CollectionsPanelProps) {
    const form = useForm<CollectionInput>({
        resolver: zodResolver(createCollectionSchema()),
        defaultValues: {
            name: "",
            description: "",
        },
    });

    if (!isAuthenticated) {
        return (
            <EmptyState
                title={m.collections_login_title()}
                description={m.collections_login_description()}
            />
        );
    }

    return (
        <section className="rounded-4xl border border-white/10 bg-white/[5.5] p-5">
            <div>
                <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">
                    {m.collections_kicker()}
                </p>
                <h2 className="mt-1 font-display text-2xl text-starlight">
                    {m.collections_title()}
                </h2>
            </div>

            <form
                className="mt-5 grid gap-3"
                onSubmit={form.handleSubmit(async (values) => {
                    try {
                        await onCreate(values);
                        form.reset();
                    } catch {
                        return;
                    }
                })}
            >
                <input
                    className="field"
                    placeholder={m.collections_name_placeholder()}
                    {...form.register("name")}
                />
                <textarea
                    className="field min-h-24 resize-none"
                    placeholder={m.collections_description_placeholder()}
                    {...form.register("description")}
                />
                <button
                    className="button-primary"
                    type="submit"
                    disabled={isLoading}
                >
                    {m.collections_submit()}
                </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
                {collections.map((collection) => (
                    <button
                        className={
                            collection.id === activeCollectionId
                                ? "rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950"
                                : "rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-slate-200"
                        }
                        type="button"
                        key={collection.id}
                        onClick={() => onSelect(collection.id)}
                    >
                        {collection.name}
                    </button>
                ))}
            </div>

            <div className="mt-6 grid gap-4">
                {activeCollectionId && items.length === 0 ? (
                    <EmptyState
                        title={m.collections_empty_title()}
                        description={m.collections_empty_description()}
                    />
                ) : null}

                {items.map((item) => (
                    <SavedItem
                        item={item}
                        key={item.id}
                        onAddTag={(tag) => onAddTag(item.id, tag)}
                    />
                ))}
            </div>
        </section>
    );
}

function SavedItem({
    item,
    onAddTag,
}: {
    item: CollectionItem;
    onAddTag: (tag: string) => Promise<void>;
}) {
    const form = useForm<{ tag: string }>({
        defaultValues: {
            tag: "",
        },
    });

    return (
        <article className="grid gap-4 rounded-3xl border border-white/10 bg-black/20 p-3 md:grid-cols-[140px_1fr]">
            <img
                className="h-32 w-full rounded-2xl object-cover md:h-full"
                src={item.thumbnail_url ?? item.image_url}
                alt={item.title}
                loading="lazy"
            />
            <div>
                <h3 className="font-display text-lg text-starlight">
                    {item.title}
                </h3>
                {item.ai_description ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                        {item.ai_description}
                    </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                        <span
                            className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100"
                            key={tag}
                        >
                            #{tag}
                        </span>
                    ))}
                </div>

                <form
                    className="mt-4 flex gap-2"
                    onSubmit={form.handleSubmit(async ({ tag }) => {
                        if (!tag.trim()) {
                            return;
                        }

                        try {
                            await onAddTag(tag);
                            form.reset();
                        } catch {
                            return;
                        }
                    })}
                >
                    <input
                        className="field h-11"
                        placeholder={m.collections_new_tag_placeholder()}
                        {...form.register("tag")}
                    />
                    <button className="button-muted" type="submit">
                        {m.collections_tag_submit()}
                    </button>
                </form>
            </div>
        </article>
    );
}
