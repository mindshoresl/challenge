import { useState } from 'react';
import { motion } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { SearchCard } from '@/features/search/ui/search-card';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover';
import { toSearchItem } from '@/entities/search/lib/to-search-item';
import type { CollectionItem } from '@/entities/collection/types';

interface CollectionItemCardProps {
  item: CollectionItem;
  onRemove: (nasaId: string) => Promise<void>;
}

export function CollectionItemCard({ item, onRemove }: CollectionItemCardProps) {
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  return (
    <motion.div
      key={item.nasaId}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="break-inside-avoid mb-6 relative group"
    >
      <SearchCard item={toSearchItem(item)} inCollection collectionId={item.collectionId} />
      <Popover
        open={removeConfirm === item.nasaId}
        onOpenChange={(open) => setRemoveConfirm(open ? item.nasaId : null)}
      >
        <PopoverTrigger asChild>
          <button className="absolute top-2 right-2 z-20 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity hover:bg-destructive group-hover:opacity-100">
            <Trash2 className="size-3.5" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-52 p-3">
          <p className="mb-3 text-sm">¿Eliminar imagen de la colección?</p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setRemoveConfirm(null)}
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              size="xs"
              disabled={deleting}
              onClick={async () => {
                setDeleting(true);
                setRemoveConfirm(null);
                try {
                  await onRemove(item.nasaId);
                } catch {
                  toast.error('Error al eliminar imagen');
                } finally {
                  setDeleting(false);
                }
              }}
            >
              {deleting ? <Spinner className="size-3" /> : null}
              {deleting ? 'Eliminando…' : 'Eliminar'}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </motion.div>
  );
}
