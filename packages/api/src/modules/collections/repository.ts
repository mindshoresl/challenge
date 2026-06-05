import { and, desc, sql as drizzleSql, eq, inArray } from "drizzle-orm";

import { db } from "../../db/client";
import { collectionItems, collections, itemTags, tags } from "../../db/schema";
import { badRequest, notFound } from "../../shared/errors";
import { requireRow } from "../../shared/rows";
import type { Collection, CollectionItem, SpaceImage, Tag } from "../../shared/types";

type CollectionRow = typeof collections.$inferSelect;
type CollectionItemRow = typeof collectionItems.$inferSelect;
type TagRow = typeof tags.$inferSelect;

export async function listCollections(userId: string): Promise<Collection[]> {
  const rows = await db
    .select()
    .from(collections)
    .where(eq(collections.userId, userId))
    .orderBy(desc(collections.updatedAt));

  return rows.map(toCollection);
}

export async function createCollection(
  userId: string,
  input: { name: string; description?: string },
): Promise<Collection> {
  const [row] = await db
    .insert(collections)
    .values({
      userId,
      name: input.name.trim(),
      description: trimOptional(input.description),
    })
    .returning();

  return toCollection(requireRow(row));
}

export async function updateCollection(
  userId: string,
  collectionId: string,
  input: { name?: string; description?: string },
): Promise<Collection> {
  if (!input.name && input.description === undefined) {
    throw badRequest("nothing to update");
  }

  const [row] = await db
    .update(collections)
    .set({
      name: input.name?.trim(),
      description: input.description === undefined ? undefined : trimOptional(input.description),
      updatedAt: new Date(),
    })
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .returning();

  if (!row) {
    throw notFound("collection not found");
  }

  return toCollection(row);
}

export async function deleteCollection(userId: string, collectionId: string) {
  const [row] = await db
    .delete(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .returning({ id: collections.id });

  if (!row) {
    throw notFound("collection not found");
  }
}

export async function addCollectionItem(
  userId: string,
  collectionId: string,
  image: SpaceImage,
  aiDescription?: string,
): Promise<CollectionItem> {
  await ensureCollectionOwner(userId, collectionId);

  const [row] = await db
    .insert(collectionItems)
    .values({
      collectionId,
      nasaId: image.nasa_id,
      title: image.title,
      imageUrl: image.image_url,
      thumbnailUrl: image.thumbnail_url,
      capturedAt: image.captured_at,
      metadata: { ...image },
      aiDescription: trimOptional(aiDescription),
    })
    .onConflictDoUpdate({
      target: [collectionItems.collectionId, collectionItems.nasaId],
      set: {
        title: image.title,
        imageUrl: image.image_url,
        thumbnailUrl: image.thumbnail_url,
        capturedAt: image.captured_at,
        metadata: { ...image },
        aiDescription: drizzleSql`COALESCE(EXCLUDED.ai_description, ${collectionItems.aiDescription})`,
      },
    })
    .returning();

  return toCollectionItem(requireRow(row), []);
}

export async function listCollectionItems(
  userId: string,
  collectionId: string,
): Promise<CollectionItem[]> {
  await ensureCollectionOwner(userId, collectionId);

  const rows = await db
    .select()
    .from(collectionItems)
    .where(eq(collectionItems.collectionId, collectionId))
    .orderBy(desc(collectionItems.capturedAt), desc(collectionItems.createdAt));

  const tagsByItemId = await loadTagsByItemId(rows.map((row) => row.id));

  return rows.map((row) => toCollectionItem(row, tagsByItemId.get(row.id) ?? []));
}

export async function deleteCollectionItem(userId: string, collectionId: string, itemId: string) {
  await ensureCollectionOwner(userId, collectionId);

  const [row] = await db
    .delete(collectionItems)
    .where(and(eq(collectionItems.collectionId, collectionId), eq(collectionItems.id, itemId)))
    .returning({ id: collectionItems.id });

  if (!row) {
    throw notFound("collection item not found");
  }
}

export async function addTagToItem(
  userId: string,
  collectionId: string,
  itemId: string,
  name: string,
): Promise<Tag> {
  await ensureItemOwner(userId, collectionId, itemId);

  const normalized = normalizeTag(name);

  const [tag] = await db
    .insert(tags)
    .values({
      userId,
      name: normalized,
    })
    .onConflictDoUpdate({
      target: [tags.userId, tags.name],
      set: {
        name: normalized,
      },
    })
    .returning();

  const savedTag = requireRow(tag);

  await db
    .insert(itemTags)
    .values({
      itemId,
      tagId: savedTag.id,
    })
    .onConflictDoNothing();

  return toTag(savedTag);
}

async function ensureCollectionOwner(userId: string, collectionId: string) {
  const [row] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound("collection not found");
  }
}

async function ensureItemOwner(userId: string, collectionId: string, itemId: string) {
  const [row] = await db
    .select({ id: collectionItems.id })
    .from(collectionItems)
    .innerJoin(collections, eq(collections.id, collectionItems.collectionId))
    .where(
      and(
        eq(collections.id, collectionId),
        eq(collections.userId, userId),
        eq(collectionItems.id, itemId),
      ),
    )
    .limit(1);

  if (!row) {
    throw notFound("collection item not found");
  }
}

async function loadTagsByItemId(itemIds: string[]) {
  const tagsByItemId = new Map<string, string[]>();

  if (itemIds.length === 0) {
    return tagsByItemId;
  }

  const rows = await db
    .select({
      itemId: itemTags.itemId,
      name: tags.name,
    })
    .from(itemTags)
    .innerJoin(tags, eq(tags.id, itemTags.tagId))
    .where(inArray(itemTags.itemId, itemIds))
    .orderBy(tags.name);

  for (const row of rows) {
    const current = tagsByItemId.get(row.itemId) ?? [];
    current.push(row.name);
    tagsByItemId.set(row.itemId, current);
  }

  return tagsByItemId;
}

function toCollection(row: CollectionRow): Collection {
  return {
    id: row.id,
    user_id: row.userId,
    name: row.name,
    description: row.description,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

function toCollectionItem(row: CollectionItemRow, itemTags: string[]): CollectionItem {
  return {
    id: row.id,
    collection_id: row.collectionId,
    nasa_id: row.nasaId,
    title: row.title,
    image_url: row.imageUrl,
    thumbnail_url: row.thumbnailUrl,
    captured_at: row.capturedAt,
    metadata: row.metadata,
    ai_description: row.aiDescription,
    tags: itemTags,
    created_at: row.createdAt.toISOString(),
  };
}

function toTag(row: TagRow): Tag {
  return {
    id: row.id,
    name: row.name,
  };
}

function trimOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed || null;
}

function normalizeTag(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    throw badRequest("tag cannot be empty");
  }

  return normalized;
}
