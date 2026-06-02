import { useState } from 'react';
import { PlusIcon, Trash2, Search, AlertTriangleIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/ui/spinner';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover';
import { CreateCollectionDialog } from '@/features/collection/ui/create-collection-dialog';
import type { Collection } from '@/entities/collection/types';

interface CollectionPanelProps {
  open: boolean;
  collections: Collection[];
  error?: string | null;
  selectedCollectionId: string | null;
  onSelectCollection: (id: string | null) => void;
  onCreateCollection: (name: string, description?: string) => Promise<Collection>;
  onDeleteCollection: (id: string) => Promise<void>;
}

export function CollectionPanel({
  open,
  collections,
  error,
  selectedCollectionId,
  onSelectCollection,
  onCreateCollection,
  onDeleteCollection,
}: CollectionPanelProps) {
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = collections.filter((col) =>
    col.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="overflow-hidden border-t"
        >
          <div className="space-y-1 px-4 py-3">
            {collections.length > 0 && (
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar colecciones…"
                  className="h-8 pl-8 text-xs"
                />
              </div>
            )}

            {error && (
              <p className="flex items-center gap-1.5 py-2 text-xs text-destructive">
                <AlertTriangleIcon className="size-3" />
                {error}
              </p>
            )}

            {filtered.length === 0 ? (
              <p className="py-2 text-xs text-muted-foreground">
                {collections.length === 0 ? 'Sin colecciones aún' : 'Sin resultados'}
              </p>
            ) : (
              <ScrollArea className="max-h-[200px]">
                <div className="space-y-1 pr-2 mt-2">
                  {filtered.map((col) => (
                    <div
                      key={col.id}
                      className={`group flex items-center justify-between rounded-lg px-3 py-2 transition-colors ${
                        col.id === selectedCollectionId ? 'bg-primary/10' : 'hover:bg-muted'
                      }`}
                    >
                      <button
                        onClick={() =>
                          onSelectCollection(col.id === selectedCollectionId ? null : col.id)
                        }
                        className="flex flex-1 items-center justify-between text-left text-sm min-w-0"
                      >
                        <span className="truncate">{col.name}</span>
                        <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                          {col.itemCount}
                        </span>
                      </button>
                      <Popover
                        open={deleteConfirm === col.id}
                        onOpenChange={(open) => setDeleteConfirm(open ? col.id : null)}
                      >
                        <PopoverTrigger asChild>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="ml-1 shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-48 p-3">
                          <p className="mb-3 text-sm">¿Eliminar colección?</p>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="xs"
                              disabled={deleting === col.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirm(null);
                              }}
                            >
                              Cancelar
                            </Button>
                            <Button
                              variant="destructive"
                              size="xs"
                              disabled={deleting === col.id}
                              onClick={async (e) => {
                                e.stopPropagation();
                                setDeleting(col.id);
                                setDeleteConfirm(null);
                                try {
                                  await onDeleteCollection(col.id);
                                } catch {
                                  toast.error('Error al eliminar colección');
                                } finally {
                                  setDeleting(null);
                                }
                              }}
                            >
                              {deleting === col.id ? <Spinner className="size-3" /> : null}
                              {deleting === col.id ? 'Eliminando…' : 'Eliminar'}
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}

            <CreateCollectionDialog
              onCreate={({ name, description }) => onCreateCollection(name, description)}
            >
              <Button variant="outline" size="xs" className="mt-2 w-full">
                <PlusIcon className="size-3.5" />
                Nueva colección
              </Button>
            </CreateCollectionDialog>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
