import type { SearchItem } from '../types';
import type { CollectionItem } from '@/entities/collection/types';

export function toSearchItem(item: CollectionItem): SearchItem {
  return {
    id: item.nasaId,
    title: item.title,
    description: item.description,
    thumbnail: item.thumbnail,
    mediaType: item.mediaType,
    keywords: item.keywords,
    dateCreated: item.dateCreated,
    center: item.center,
    photographer: item.photographer,
    location: item.location,
    enrichedContent: item.enrichedContent,
  };
}
