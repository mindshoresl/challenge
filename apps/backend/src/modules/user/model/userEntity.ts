import { PutCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { dynamoClient } from '../../../lib/dynamodb.js';
import { env } from '../../../config/env.js';
import type { User } from './userTypes.js';

export interface CreateUserInput {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

function toUser(item: Record<string, unknown>): User {
  return {
    id: item.id as string,
    email: item.email as string,
    name: item.name as string,
    passwordHash: item.passwordHash as string,
    createdAt: item.createdAt as string,
    updatedAt: item.updatedAt as string,
  };
}

export async function createUser(data: CreateUserInput): Promise<User> {
  const now = new Date().toISOString();
  const user: User = {
    id: data.id,
    email: data.email,
    name: data.name,
    passwordHash: data.passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  await dynamoClient.send(
    new PutCommand({
      TableName: env.WORKSPACE_TABLE,
      Item: {
        PK: `USER#${user.id}`,
        SK: 'METADATA',
        GSI1PK: `EMAIL#${user.email}`,
        ...user,
      },
      ConditionExpression: 'attribute_not_exists(PK)',
    }),
  );

  return user;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const response = await dynamoClient.send(
    new QueryCommand({
      TableName: env.WORKSPACE_TABLE,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :pk',
      ExpressionAttributeValues: { ':pk': `EMAIL#${email}` },
    }),
  );

  if (!response.Items || response.Items.length === 0) {
    return null;
  }

  return toUser(response.Items[0] as Record<string, unknown>);
}

export async function findUserById(id: string): Promise<User | null> {
  const response = await dynamoClient.send(
    new GetCommand({
      TableName: env.WORKSPACE_TABLE,
      Key: { PK: `USER#${id}`, SK: 'METADATA' },
    }),
  );

  if (!response.Item) {
    return null;
  }

  return toUser(response.Item as Record<string, unknown>);
}
