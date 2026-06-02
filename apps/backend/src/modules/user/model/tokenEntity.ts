import { randomUUID, createHash } from 'node:crypto';
import { PutCommand, QueryCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { dynamoClient } from '../../../lib/dynamodb.js';
import { env } from '../../../config/env.js';

const MAX_TOKENS_PER_USER = 5;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createRefreshToken(userId: string): Promise<string> {
  const token = randomUUID();
  const tokenHash = hashToken(token);

  const tokens = await getUserTokens(userId);

  if (tokens.length >= MAX_TOKENS_PER_USER) {
    tokens.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    await dynamoClient.send(
      new DeleteCommand({
        TableName: env.WORKSPACE_TABLE,
        Key: { PK: tokens[0].PK, SK: tokens[0].SK },
      }),
    );
  }

  await dynamoClient.send(
    new PutCommand({
      TableName: env.WORKSPACE_TABLE,
      Item: {
        PK: `USER#${userId}`,
        SK: `TOKEN#${tokenHash}`,
        GSI2PK: `TOKEN#${tokenHash}`,
        id: tokenHash,
        tokenHash,
        userId,
        expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_IN_MS).toISOString(),
        createdAt: new Date().toISOString(),
      },
    }),
  );

  return token;
}

export async function findRefreshToken(token: string) {
  const tokenHash = hashToken(token);

  const response = await dynamoClient.send(
    new QueryCommand({
      TableName: env.WORKSPACE_TABLE,
      IndexName: 'GSI2',
      KeyConditionExpression: 'GSI2PK = :pk',
      ExpressionAttributeValues: { ':pk': `TOKEN#${tokenHash}` },
    }),
  );

  if (!response.Items || response.Items.length === 0) {
    return null;
  }

  const item = response.Items[0];

  if (item.expiresAt && new Date(item.expiresAt) < new Date()) {
    return null;
  }

  return {
    userId: item.userId as string,
    PK: item.PK as string,
    SK: item.SK as string,
  };
}

export async function consumeRefreshToken(token: string, userId: string): Promise<boolean> {
  const tokenHash = hashToken(token);

  try {
    await dynamoClient.send(
      new DeleteCommand({
        TableName: env.WORKSPACE_TABLE,
        Key: { PK: `USER#${userId}`, SK: `TOKEN#${tokenHash}` },
        ConditionExpression: 'attribute_exists(PK)',
      }),
    );
    return true;
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      return false;
    }
    throw error;
  }
}

export async function deleteRefreshToken(token: string, userId: string): Promise<boolean> {
  const tokenHash = hashToken(token);

  try {
    await dynamoClient.send(
      new DeleteCommand({
        TableName: env.WORKSPACE_TABLE,
        Key: { PK: `USER#${userId}`, SK: `TOKEN#${tokenHash}` },
        ConditionExpression: 'attribute_exists(PK)',
      }),
    );
    return true;
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      return false;
    }
    throw error;
  }
}

async function getUserTokens(userId: string) {
  const response = await dynamoClient.send(
    new QueryCommand({
      TableName: env.WORKSPACE_TABLE,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': `USER#${userId}`,
        ':sk': 'TOKEN#',
      },
    }),
  );

  return (response.Items || []) as Array<{
    PK: string;
    SK: string;
    createdAt: string;
  }>;
}

export async function deleteAllUserTokens(userId: string): Promise<void> {
  const tokens = await getUserTokens(userId);

  if (tokens.length === 0) return;

  await Promise.all(
    tokens.map((t) =>
      dynamoClient.send(
        new DeleteCommand({
          TableName: env.WORKSPACE_TABLE,
          Key: { PK: t.PK, SK: t.SK },
        }),
      ),
    ),
  );
}
