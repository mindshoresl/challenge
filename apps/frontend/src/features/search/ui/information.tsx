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
import type { SearchItem } from '@/entities/search/types';
import type { ReactNode } from 'react';

interface InformationProps {
  item: SearchItem;
  children: ReactNode;
}

function formatDate(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function Information({ item, children }: InformationProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="sm:max-w-2xl p-0 overflow-hidden bg-background"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{item.title}</DialogTitle>
        </DialogHeader>
        <div className="relative h-[300px] overflow-hidden ">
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
        <div className="space-y-5 p-6">
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Descripción
            </h3>
            <p className="text-sm leading-relaxed">
              {item.description || 'Sin descripción disponible.'}
            </p>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Curiosidades
            </h3>
            <p className="text-sm italic text-muted-foreground">Próximamente…</p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
