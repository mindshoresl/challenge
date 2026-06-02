import { randomUUID } from 'node:crypto';
import {
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { dynamoClient } from '../../../lib/dynamodb.js';
import { env } from '../../../config/env.js';
import type { Collection, CreateCollectionDTO, UpdateCollectionDTO } from './collectionTypes.js';

export async function createCollection(
  userId: string,
  data: CreateCollectionDTO,
): Promise<Collection> {
  const now = new Date().toISOString();
  const id = randomUUID();

  const collection: Collection = {
    id,
    userId,
    name: data.name,
    description: data.description ?? '',
    itemCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  await dynamoClient.send(
    new PutCommand({
      TableName: env.WORKSPACE_TABLE,
      Item: {
        PK: `USER#${userId}`,
        SK: `COLLECTION#${id}`,
        ...collection,
      },
      ConditionExpression: 'attribute_not_exists(PK)',
    }),
  );

  return collection;
}

export async function findCollectionById(
  userId: string,
  collectionId: string,
): Promise<Collection | null> {
  const response = await dynamoClient.send(
    new GetCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `COLLECTION#${collectionId}` },
    }),
  );

  if (!response.Item) return null;

  const item = response.Item as Record<string, unknown>;
  return {
    id: item.id as string,
    userId: item.userId as string,
    name: item.name as string,
    description: item.description as string,
    itemCount: (item.itemCount as number) ?? 0,
    createdAt: item.createdAt as string,
    updatedAt: item.updatedAt as string,
  };
}

export async function listCollections(userId: string): Promise<Collection[]> {
  const response = await dynamoClient.send(
    new QueryCommand({
      TableName: env.WORKSPACE_TABLE,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': `USER#${userId}`,
        ':sk': 'COLLECTION#',
      },
    }),
  );

  return (response.Items ?? []).map((item) => ({
    id: item.id as string,
    userId: item.userId as string,
    name: item.name as string,
    description: item.description as string,
    itemCount: (item.itemCount as number) ?? 0,
    createdAt: item.createdAt as string,
    updatedAt: item.updatedAt as string,
  }));
}

export async function updateCollection(
  userId: string,
  collectionId: string,
  data: UpdateCollectionDTO,
): Promise<Collection | null> {
  const updates: string[] = [];
  const expressionValues: Record<string, unknown> = {};
  const expressionNames: Record<string, string> = {};

  if (data.name !== undefined) {
    updates.push('#name = :name');
    expressionValues[':name'] = data.name;
    expressionNames['#name'] = 'name';
  }

  if (data.description !== undefined) {
    updates.push('#description = :description');
    expressionValues[':description'] = data.description;
    expressionNames['#description'] = 'description';
  }

  if (updates.length === 0) return findCollectionById(userId, collectionId);

  updates.push('#updatedAt = :updatedAt');
  expressionValues[':updatedAt'] = new Date().toISOString();
  expressionNames['#updatedAt'] = 'updatedAt';

  const response = await dynamoClient.send(
    new UpdateCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `COLLECTION#${collectionId}` },
      UpdateExpression: `SET ${updates.join(', ')}`,
      ExpressionAttributeNames: expressionNames,
      ExpressionAttributeValues: expressionValues,
      ReturnValues: 'ALL_NEW',
      ConditionExpression: 'attribute_exists(PK)',
    }),
  );

  if (!response.Attributes) return null;

  const item = response.Attributes as Record<string, unknown>;
  return {
    id: item.id as string,
    userId: item.userId as string,
    name: item.name as string,
    description: item.description as string,
    itemCount: (item.itemCount as number) ?? 0,
    createdAt: item.createdAt as string,
    updatedAt: item.updatedAt as string,
  };
}

export async function deleteCollection(userId: string, collectionId: string): Promise<void> {
  await dynamoClient.send(
    new DeleteCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `COLLECTION#${collectionId}` },
      ConditionExpression: 'attribute_exists(PK)',
    }),
  );
}

export async function incrementItemCount(
  userId: string,
  collectionId: string,
  delta: number,
): Promise<void> {
  await dynamoClient.send(
    new UpdateCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${userId}`, SK: `COLLECTION#${collectionId}` },
      UpdateExpression: 'ADD itemCount :delta',
      ExpressionAttributeValues: { ':delta': delta },
      ConditionExpression: 'attribute_exists(PK)',
    }),
  );
}
