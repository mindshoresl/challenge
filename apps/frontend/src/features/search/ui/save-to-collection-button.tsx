import { useState } from 'react';
import { BookmarkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover';
import { addCollectionItem } from '@/entities/collection/api/collection-api';
import { useCollections } from '@/entities/collection/lib/use-collections';
import type { SearchItem } from '@/entities/search/types';
import type { EnrichedContent } from '@/entities/enrichment/types';

interface SaveToCollectionButtonProps {
  item: SearchItem;
  enrichedContent: EnrichedContent | null;
}

export function SaveToCollectionButton({ item, enrichedContent }: SaveToCollectionButtonProps) {
  const { collections, mutate: mutateCollections } = useCollections();
  const [addingTo, setAddingTo] = useState<string | null>(null);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <BookmarkIcon className="size-3.5" />
          Guardar en colección
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1">
        {collections.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">
            Sin colecciones disponibles
          </p>
        ) : (
          collections.map((col) => (
            <button
              key={col.id}
              disabled={addingTo === col.id}
              onClick={async () => {
                setAddingTo(col.id);
                try {
                  await addCollectionItem(col.id, {
                    nasaId: item.id,
                    title: item.title,
                    description: item.description,
                    thumbnail: item.thumbnail,
                    mediaType: item.mediaType,
                    keywords: item.keywords,
                    center: item.center,
                    dateCreated: item.dateCreated,
                    photographer: item.photographer,
                    location: item.location,
                    enrichedContent: enrichedContent ?? undefined,
                  });
                  await mutateCollections();
                } catch {
                  toast.error('Error al guardar en colección');
                } finally {
                  setAddingTo(null);
                }
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted"
            >
              <span className="truncate">{col.name}</span>
              {addingTo === col.id ? (
                <Spinner className="size-3.5 shrink-0" />
              ) : (
                <span className="text-xs text-muted-foreground">{col.itemCount}</span>
              )}
            </button>
          ))
        )}
      </PopoverContent>
    </Popover>
  );
}
