import {
  PutCommand,
  QueryCommand,
  DeleteCommand,
  GetCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { dynamoClient } from '../../../lib/dynamodb.js';
import { env } from '../../../config/env.js';
import type { CollectionItem, AddItemDTO } from './collectionTypes.js';

export async function addItem(
  userId: string,
  collectionId: string,
  data: AddItemDTO,
): Promise<CollectionItem> {
  const now = new Date().toISOString();

  const item: CollectionItem = {
    collectionId,
    nasaId: data.nasaId,
    userId,
    title: data.title,
    description: data.description ?? '',
    thumbnail: data.thumbnail ?? '',
    mediaType: data.mediaType ?? 'image',
    keywords: data.keywords ?? [],
    center: data.center ?? '',
    dateCreated: data.dateCreated ?? '',
    photographer: data.photographer,
    location: data.location,
    enrichedContent: data.enrichedContent,
    savedAt: now,
  };

  await dynamoClient.send(
    new PutCommand({
      TableName: env.WORKSPACE_TABLE,
      Item: {
        PK: `USER#${userId}`,
        SK: `CITEM#${collectionId}#${data.nasaId}`,
        GSI3PK: `NASA#${data.nasaId}`,
        ...item,
      },
      ConditionExpression: 'attribute_not_exists(PK)',
    }),
  );

  return item;
}

export async function findItem(
  userId: string,
  collectionId: string,
  nasaId: string,
): Promise<CollectionItem | null> {
  const response = await dynamoClient.send(
    new GetCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `CITEM#${collectionId}#${nasaId}` },
    }),
  );

  if (!response.Item) return null;

  const item = response.Item as Record<string, unknown>;
  return {
    collectionId: item.collectionId as string,
    nasaId: item.nasaId as string,
    userId: item.userId as string,
    title: item.title as string,
    description: item.description as string,
    thumbnail: item.thumbnail as string,
    mediaType: item.mediaType as string,
    keywords: item.keywords as string[],
    center: item.center as string,
    dateCreated: item.dateCreated as string,
    photographer: item.photographer as string | undefined,
    location: item.location as string | undefined,
    enrichedContent: item.enrichedContent as
      | { funFacts: string[]; historicalContext: string }
      | undefined,
    savedAt: item.savedAt as string,
  };
}

export async function listItems(
  userId: string,
  collectionId: string,
  limit = 20,
  lastKey?: Record<string, unknown>,
): Promise<{ items: CollectionItem[]; nextPageToken: string | null }> {
  const response = await dynamoClient.send(
    new QueryCommand({
      TableName: env.WORKSPACE_TABLE,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': `USER#${userId}`,
        ':sk': `CITEM#${collectionId}#`,
      },
      Limit: limit,
      ExclusiveStartKey: lastKey,
    }),
  );

  const items: CollectionItem[] = (response.Items ?? []).map((item) => ({
    collectionId: item.collectionId as string,
    nasaId: item.nasaId as string,
    userId: item.userId as string,
    title: item.title as string,
    description: item.description as string,
    thumbnail: item.thumbnail as string,
    mediaType: item.mediaType as string,
    keywords: item.keywords as string[],
    center: item.center as string,
    dateCreated: item.dateCreated as string,
    photographer: item.photographer as string | undefined,
    location: item.location as string | undefined,
    enrichedContent: item.enrichedContent as
      | { funFacts: string[]; historicalContext: string }
      | undefined,
    savedAt: item.savedAt as string,
  }));

  const nextPageToken = response.LastEvaluatedKey
    ? Buffer.from(JSON.stringify(response.LastEvaluatedKey)).toString('base64')
    : null;

  return { items, nextPageToken };
}

export async function deleteItem(
  userId: string,
  collectionId: string,
  nasaId: string,
): Promise<boolean> {
  try {
    await dynamoClient.send(
      new DeleteCommand({
        TableName: env.WORKSPACE_TABLE,
        Key: { PK: `USER#${userId}`, SK: `CITEM#${collectionId}#${nasaId}` },
        ConditionExpression: 'attribute_exists(PK)',
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export async function updateItemTags(
  userId: string,
  collectionId: string,
  nasaId: string,
  tags: string[],
): Promise<void> {
  await dynamoClient.send(
    new UpdateCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `CITEM#${collectionId}#${nasaId}` },
      UpdateExpression: 'SET #keywords = :tags',
      ExpressionAttributeNames: { '#keywords': 'keywords' },
      ExpressionAttributeValues: { ':tags': tags },
    }),
  );
}

export async function deleteAllCollectionItems(
  userId: string,
  collectionId: string,
): Promise<number> {
  let deletedCount = 0;
  let lastKey: Record<string, unknown> | undefined;

  do {
    const response = await dynamoClient.send(
      new QueryCommand({
        TableName: env.WORKSPACE_TABLE,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': `USER#${userId}`,
          ':sk': `CITEM#${collectionId}#`,
        },
        ExclusiveStartKey: lastKey,
      }),
    );

    const items = response.Items ?? [];
    if (items.length === 0) break;

    await Promise.all(
      items.map((item) =>
        dynamoClient.send(
          new DeleteCommand({
            TableName: env.WORKSPACE_TABLE,
            Key: { PK: item.PK as string, SK: item.SK as string },
          }),
        ),
      ),
    );

    deletedCount += items.length;
    lastKey = response.LastEvaluatedKey;
  } while (lastKey);

  return deletedCount;
}
