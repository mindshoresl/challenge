export interface SearchItem {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  mediaType: string;
  dateCreated: string;
  center: string;
  thumbnail: string;
  photographer?: string;
  location?: string;
  album?: string;
  secondaryCreator?: string;
  enrichedContent?: {
    funFacts: string[];
    historicalContext: string;
  };
}

export interface SearchResponse {
  items: SearchItem[];
  totalHits: number;
  page: number;
}

export interface SearchFilters {
  yearStart?: string;
  yearEnd?: string;
  rover?: string;
  camera?: string;
  mission?: string;
  mediaType?: 'image' | 'video';
}
