import { ArrowRight } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Information } from './information';
import { formatDate } from '@/shared/lib/format-date';
import type { SearchItem } from '@/entities/search/types';

interface SearchCardProps {
  item: SearchItem;
  inCollection?: boolean;
  collectionId?: string;
}

export function SearchCard({ item, inCollection, collectionId }: SearchCardProps) {
  const img = item.thumbnail;

  return (
    <div className="group/card relative h-[300px] sm:h-[400px] overflow-hidden rounded-xl">
      {img && (
        <img
          src={img}
          alt={item.title}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      )}

      {img && (
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={img}
            alt=""
            className="h-full w-full object-cover blur-lg"
            style={{
              maskImage: 'linear-gradient(to top, black 40%, transparent 80%)',
              WebkitMaskImage: 'linear-gradient(to top, black 40%, transparent 80%)',
            }}
            loading="lazy"
          />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-end p-5 text-white">
        <img src="/nasa-logo.svg" alt="NASA" className="h-4 w-auto shrink-0" />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-5 text-white">
        <div className="flex-1 min-w-0 mr-4">
          <h3 className="font-heading text-lg font-medium leading-snug line-clamp-2">
            {item.title}
          </h3>
          {item.dateCreated && (
            <p className="mt-1 text-xs text-white/60">{formatDate(item.dateCreated)}</p>
          )}
        </div>
        <Information item={item} inCollection={inCollection} collectionId={collectionId}>
          <Button variant="ghost" className="bg-white text-black w-[50px] h-[50px] rounded-full">
            <ArrowRight />
          </Button>
        </Information>
      </div>
    </div>
  );
}
