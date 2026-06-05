import { useState } from "react";
import { AuthPanel } from "./components/AuthPanel";
import { CollectionsPanel } from "./components/CollectionsPanel";
import { Comparator } from "./components/Comparator";
import { ImageGrid } from "./components/ImageGrid";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { SearchPanel } from "./components/SearchPanel";
import { SessionCard } from "./components/SessionCard";
import { Timeline } from "./components/Timeline";
import { useSpaceCurator } from "./hooks/useSpaceCurator";
import { type AppLocale, currentLocale, switchLocale } from "./lib/i18n";
import * as m from "./paraglide/messages.js";

export function App() {
  const [locale, setLocale] = useState(currentLocale);
  const curator = useSpaceCurator();

  function changeLocale(nextLocale: AppLocale) {
    switchLocale(nextLocale);
    setLocale(nextLocale);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-cosmos text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(251,191,36,0.16),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.06)_0_1px,transparent_1px)] bg-[length:auto,auto,42px_42px]" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-8 px-4 py-6 md:px-8 lg:py-10">
        <header className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-end">
          <section className="animate-rise">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <p className="text-xs uppercase tracking-[0.5em] text-cyan-300">
                {m.app_challenge_label()}
              </p>
              <LanguageSwitcher locale={locale} onChange={changeLocale} />
            </div>
            <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.95] text-starlight md:text-7xl">
              {m.app_title()}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300">
              {m.app_description()}
            </p>
          </section>

          {curator.auth.token && curator.auth.user ? (
            <SessionCard user={curator.auth.user} onLogout={curator.authPanel.logout} />
          ) : (
            <AuthPanel
              isLoading={curator.authPanel.isLoading}
              error={curator.authPanel.error}
              onLogin={curator.authPanel.login}
              onRegister={curator.authPanel.register}
            />
          )}
        </header>

        <SearchPanel
          isLoading={curator.search.isFetching}
          onSearch={curator.search.submit}
          onSemanticSearch={curator.search.semantic}
        />

        <div className="grid gap-8 xl:grid-cols-[1fr_390px]">
          <div className="grid gap-8">
            <Timeline images={curator.images} />
            <ImageGrid
              images={curator.images}
              selectedIds={curator.selectedImageIds}
              collections={curator.collections}
              activeCollectionId={curator.currentCollectionId}
              aiNotes={curator.aiNotesByImageId}
              suggestedTags={curator.tagSuggestionsByImageId}
              isLoading={curator.search.isLoading}
              error={curator.search.error}
              isAuthenticated={curator.isAuthenticated}
              actionError={curator.imageActions.error}
              enrichingImageId={curator.imageActions.enrichingImageId}
              savingImageId={curator.imageActions.savingImageId}
              suggestingTagsImageId={curator.imageActions.suggestingTagsImageId}
              onToggleSelect={curator.imageActions.toggleSelection}
              onEnrich={curator.imageActions.enrich}
              onSuggestTags={curator.imageActions.suggestTags}
              onAddToCollection={curator.imageActions.saveToCollection}
            />
          </div>

          <aside className="grid content-start gap-8">
            <CollectionsPanel
              collections={curator.collections}
              items={curator.collectionItems}
              activeCollectionId={curator.currentCollectionId}
              isAuthenticated={curator.isAuthenticated}
              isLoading={curator.collectionsPanel.isLoading}
              onCreate={curator.collectionsPanel.createCollection}
              onSelect={curator.collectionsPanel.selectCollection}
              onAddTag={curator.collectionsPanel.addTag}
            />
            <Comparator
              images={curator.selectedImages}
              analysis={curator.comparisonText}
              isLoading={curator.comparator.isLoading}
              isAuthenticated={curator.isAuthenticated}
              error={curator.comparator.error}
              onCompare={curator.comparator.compare}
              onClear={curator.comparator.clear}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
