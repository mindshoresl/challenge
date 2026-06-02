import api from '@/shared/api/client';
import { AxiosError } from 'axios';
import type { Collection, CollectionItem, AddItemDTO } from '../types';

function extractError(err: unknown, fallback: string): never {
  if (err instanceof AxiosError) {
    const body = err.response?.data as { error?: string } | undefined;
    throw new Error(body?.error || fallback);
  }
  throw err;
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const { data } = await api.get('/api/collections');
    return data;
  } catch (err) {
    extractError(err, 'Error al obtener colecciones');
  }
}

export async function createCollection(body: {
  name: string;
  description?: string;
}): Promise<Collection> {
  try {
    const { data } = await api.post('/api/collections', body);
    return data;
  } catch (err) {
    extractError(err, 'Error al crear colección');
  }
}

export async function deleteCollection(id: string): Promise<void> {
  try {
    await api.delete(`/api/collections/${id}`);
  } catch (err) {
    extractError(err, 'Error al eliminar colección');
  }
}

export async function getCollectionItems(collectionId: string): Promise<CollectionItem[]> {
  try {
    const { data } = await api.get(`/api/collections/${collectionId}`);
    return data.items;
  } catch (err) {
    extractError(err, 'Error al obtener items');
  }
}

export async function addCollectionItem(
  collectionId: string,
  body: AddItemDTO,
): Promise<CollectionItem> {
  try {
    const { data } = await api.post(`/api/collections/${collectionId}/items`, body);
    return data;
  } catch (err) {
    extractError(err, 'Error al agregar item');
  }
}

export async function deleteCollectionItem(collectionId: string, nasaId: string): Promise<void> {
  try {
    await api.delete(`/api/collections/${collectionId}/items/${nasaId}`);
  } catch (err) {
    extractError(err, 'Error al eliminar item');
  }
}

export async function updateItemTags(
  collectionId: string,
  nasaId: string,
  tags: string[],
): Promise<void> {
  try {
    await api.patch(`/api/collections/${collectionId}/items/${nasaId}/tags`, { tags });
  } catch (err) {
    extractError(err, 'Error al actualizar tags');
  }
}
