import api from '@/shared/api/client';
import type { Collection, CollectionItem, AddItemDTO } from '../types';

export async function getCollections(): Promise<Collection[]> {
  const { data } = await api.get('/api/collections');
  return data;
}

export async function createCollection(body: {
  name: string;
  description?: string;
}): Promise<Collection> {
  const { data } = await api.post('/api/collections', body);
  return data;
}

export async function deleteCollection(id: string): Promise<void> {
  await api.delete(`/api/collections/${id}`);
}

export async function getCollectionItems(collectionId: string): Promise<CollectionItem[]> {
  const { data } = await api.get(`/api/collections/${collectionId}`);
  return data.items;
}

export async function addCollectionItem(
  collectionId: string,
  body: AddItemDTO,
): Promise<CollectionItem> {
  const { data } = await api.post(`/api/collections/${collectionId}/items`, body);
  return data;
}

export async function deleteCollectionItem(collectionId: string, nasaId: string): Promise<void> {
  await api.delete(`/api/collections/${collectionId}/items/${nasaId}`);
}

export async function updateItemTags(
  collectionId: string,
  nasaId: string,
  tags: string[],
): Promise<void> {
  await api.patch(`/api/collections/${collectionId}/items/${nasaId}/tags`, { tags });
}
