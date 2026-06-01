import * as collectionEntity from '../model/collectionEntity.js';
import * as collectionItemEntity from '../model/collectionItemEntity.js';
import type {
  Collection,
  CollectionItem,
  CreateCollectionDTO,
  UpdateCollectionDTO,
  AddItemDTO,
} from '../model/collectionTypes.js';

export async function create(userId: string, data: CreateCollectionDTO): Promise<Collection> {
  return collectionEntity.createCollection(userId, data);
}

export async function list(userId: string): Promise<Collection[]> {
  return collectionEntity.listCollections(userId);
}

export async function getById(
  userId: string,
  collectionId: string,
  pageToken?: string,
  limit = 20,
): Promise<{
  collection: Collection;
  items: CollectionItem[];
  total: number;
  nextPageToken: string | null;
} | null> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return null;

  const lastKey = pageToken
    ? (JSON.parse(Buffer.from(pageToken, 'base64').toString('utf-8')) as Record<string, unknown>)
    : undefined;

  const { items, nextPageToken } = await collectionItemEntity.listItems(
    userId,
    collectionId,
    limit,
    lastKey,
  );
  const total = collection.itemCount;

  return { collection, items, total, nextPageToken };
}

export async function update(
  userId: string,
  collectionId: string,
  data: UpdateCollectionDTO,
): Promise<Collection | null> {
  return collectionEntity.updateCollection(userId, collectionId, data);
}

export async function remove(userId: string, collectionId: string): Promise<boolean> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return false;

  await collectionItemEntity.deleteAllCollectionItems(userId, collectionId);
  await collectionEntity.deleteCollection(userId, collectionId);
  return true;
}

export async function addItem(
  userId: string,
  collectionId: string,
  data: AddItemDTO,
): Promise<CollectionItem | null> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return null;

  const existing = await collectionItemEntity.findItem(userId, collectionId, data.nasaId);
  if (existing) return existing;

  const item = await collectionItemEntity.addItem(userId, collectionId, data);
  await collectionEntity.incrementItemCount(userId, collectionId, 1);
  return item;
}

export async function removeItem(
  userId: string,
  collectionId: string,
  nasaId: string,
): Promise<boolean> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return false;

  const deleted = await collectionItemEntity.deleteItem(userId, collectionId, nasaId);
  if (deleted) {
    await collectionEntity.incrementItemCount(userId, collectionId, -1);
  }
  return deleted;
}

export async function updateItemTags(
  userId: string,
  collectionId: string,
  nasaId: string,
  tags: string[],
): Promise<boolean> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return false;
  await collectionItemEntity.updateItemTags(userId, collectionId, nasaId, tags);
  return true;
}

export async function listItems(
  userId: string,
  collectionId: string,
  pageToken?: string,
  limit = 20,
): Promise<{ items: CollectionItem[]; nextPageToken: string | null } | null> {
  const collection = await collectionEntity.findCollectionById(userId, collectionId);
  if (!collection) return null;

  const lastKey = pageToken
    ? (JSON.parse(Buffer.from(pageToken, 'base64').toString('utf-8')) as Record<string, unknown>)
    : undefined;

  return collectionItemEntity.listItems(userId, collectionId, limit, lastKey);
}
