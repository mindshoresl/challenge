export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionItem {
  collectionId: string;
  nasaId: string;
  userId: string;
  title: string;
  description: string;
  thumbnail: string;
  mediaType: string;
  keywords: string[];
  center: string;
  dateCreated: string;
  photographer?: string;
  location?: string;
  enrichedContent?: {
    funFacts: string[];
    historicalContext: string;
  };
  savedAt: string;
}

export interface AddItemDTO {
  nasaId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  mediaType?: string;
  keywords?: string[];
  center?: string;
  dateCreated?: string;
  photographer?: string;
  location?: string;
  enrichedContent?: {
    funFacts: string[];
    historicalContext: string;
  };
}
