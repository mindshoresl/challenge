import { type ReactNode, useState } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';
import { toast } from 'sonner';
import { XIcon, SparklesIcon, RotateCcwIcon } from 'lucide-react';
import { useEnrichment } from '@/entities/enrichment/lib/use-enrichment';
import { useTags } from '@/entities/tags/lib/use-tags';
import { updateItemTags } from '@/entities/collection/api/collection-api';
import { useSWRConfig } from 'swr';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { formatDate } from '@/shared/lib/format-date';
import { EnrichmentSection } from './enrichment-section';
import { SaveToCollectionButton } from './save-to-collection-button';
import type { SearchItem } from '@/entities/search/types';

interface InformationProps {
  item: SearchItem;
  children: ReactNode;
  inCollection?: boolean;
  collectionId?: string;
}

export function Information({ item, children, inCollection, collectionId }: InformationProps) {
  const {
    received,
    content,
    status: enrichStatus,
    generate,
    cancel,
  } = useEnrichment(item.enrichedContent);
  const {
    suggested,
    selected,
    status: tagStatus,
    isDirty,
    suggest,
    toggleTag,
    reset,
  } = useTags(item.keywords);
  const { mutate } = useSWRConfig();
  const [saving, setSaving] = useState(false);

  const handleSaveTags = async () => {
    if (!collectionId) return;
    setSaving(true);
    try {
      await updateItemTags(collectionId, item.id, selected);
      await mutate(['collections', collectionId]);
      toast.success('Tags guardados');
    } catch {
      toast.error('Error al guardar tags');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          cancel();
          reset();
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="sm:max-w-2xl p-0 overflow-hidden bg-background"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{item.title}</DialogTitle>
        </DialogHeader>
        <div className="relative h-[300px] overflow-hidden">
          <img
            src={item.thumbnail}
            alt={item.title}
            className="h-full w-full object-cover"
            style={{
              maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h2 className="text-xl font-bold">{item.title}</h2>
            {item.dateCreated && (
              <p className="mt-1 text-sm text-white/80">{formatDate(item.dateCreated)}</p>
            )}
          </div>
          <DialogClose className="absolute top-4 right-4" asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="bg-black/40 text-white hover:bg-black/60"
            >
              <XIcon />
            </Button>
          </DialogClose>
        </div>
        <ScrollArea className="max-h-[400px]">
          <div className="space-y-5 p-6">
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Descripción
              </h3>
              <p className="text-sm leading-relaxed">
                {item.description || 'Sin descripción disponible.'}
              </p>
            </section>

            {collectionId && (
              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Tags
                </h3>

                {selected.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {selected.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                      >
                        {tag}
                        <XIcon className="size-3" />
                      </button>
                    ))}
                  </div>
                )}

                {selected.length === 0 && tagStatus === 'idle' && (
                  <p className="mb-3 text-xs text-muted-foreground">Sin tags.</p>
                )}

                {tagStatus === 'idle' && (
                  <Button variant="outline" size="sm" onClick={() => suggest(item)}>
                    <SparklesIcon className="size-3.5" />
                    Sugerir tags con IA
                  </Button>
                )}

                {tagStatus === 'loading' && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Spinner className="size-4" />
                    Generando sugerencias…
                  </div>
                )}

                {tagStatus === 'success' &&
                  suggested.filter((t) => !selected.includes(t)).length > 0 && (
                    <div className="mb-3">
                      <p className="mb-1.5 text-xs text-muted-foreground">Sugerencias de IA:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {suggested
                          .filter((t) => !selected.includes(t))
                          .map((tag) => (
                            <button
                              key={tag}
                              onClick={() => toggleTag(tag)}
                              className="inline-flex items-center rounded-full border border-dashed px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent"
                            >
                              + {tag}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}

                {tagStatus === 'success' &&
                  suggested.filter((t) => !selected.includes(t)).length === 0 &&
                  selected.length > 0 && (
                    <p className="mb-3 text-xs text-muted-foreground">
                      Todas las sugerencias han sido agregadas.
                    </p>
                  )}

                {tagStatus === 'error' && (
                  <div className="mb-3 space-y-2">
                    <p className="text-xs text-destructive">No se pudieron generar sugerencias.</p>
                    <Button variant="outline" size="sm" onClick={() => suggest(item)}>
                      <RotateCcwIcon className="size-3.5" />
                      Reintentar
                    </Button>
                  </div>
                )}

                {isDirty && (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={handleSaveTags} disabled={saving}>
                      {saving && <Spinner className="size-3.5" />}
                      {saving ? 'Guardando…' : 'Guardar tags'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={reset} disabled={saving}>
                      Descartar
                    </Button>
                  </div>
                )}
              </section>
            )}

            <EnrichmentSection
              item={item}
              status={enrichStatus}
              received={received}
              content={content}
              onGenerate={generate}
            />

            {!inCollection && (
              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Acciones
                </h3>
                <SaveToCollectionButton item={item} enrichedContent={content} />
              </section>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
