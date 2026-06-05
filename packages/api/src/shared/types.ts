export type User = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type SpaceImage = {
  id: string;
  nasa_id: string;
  title: string;
  description?: string | null;
  image_url: string;
  thumbnail_url?: string | null;
  captured_at?: string | null;
  mission?: string | null;
  rover?: string | null;
  camera?: string | null;
  source: string;
  metadata: Record<string, unknown>;
};

export type SearchParams = {
  q?: string;
  date_from?: string;
  date_to?: string;
  rover?: string;
  camera?: string;
  mission?: string;
  page?: number;
};

export type Collection = {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
};

export type CollectionItem = {
  id: string;
  collection_id: string;
  nasa_id: string;
  title: string;
  image_url: string;
  thumbnail_url?: string | null;
  captured_at?: string | null;
  metadata: Record<string, unknown>;
  ai_description?: string | null;
  tags: string[];
  created_at: string;
};

export type Tag = {
  id: string;
  name: string;
};
