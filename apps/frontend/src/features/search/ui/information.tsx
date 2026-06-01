import { type ReactNode } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { XIcon } from 'lucide-react';
import { useEnrichment } from '@/entities/enrichment/lib/use-enrichment';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { formatDate } from '@/shared/lib/format-date';
import { EnrichmentSection } from './enrichment-section';
import { SaveToCollectionButton } from './save-to-collection-button';
import type { SearchItem } from '@/entities/search/types';

interface InformationProps {
  item: SearchItem;
  children: ReactNode;
  inCollection?: boolean;
}

export function Information({ item, children, inCollection }: InformationProps) {
  const { received, content, status, generate, cancel } = useEnrichment(item.enrichedContent);

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) cancel();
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

            <EnrichmentSection
              item={item}
              status={status}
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
