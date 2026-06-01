import { CreateTableCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { dynamoClient } from './dynamodb.js';
import { env } from '../config/env.js';

export async function ensureTableExists(): Promise<void> {
  try {
    await dynamoClient.send(new DescribeTableCommand({ TableName: env.WORKSPACE_TABLE }));
    return;
  } catch {
    const command = new CreateTableCommand({
      TableName: env.WORKSPACE_TABLE,
      AttributeDefinitions: [
        { AttributeName: 'PK', AttributeType: 'S' },
        { AttributeName: 'SK', AttributeType: 'S' },
        { AttributeName: 'GSI1PK', AttributeType: 'S' },
        { AttributeName: 'GSI2PK', AttributeType: 'S' },
        { AttributeName: 'GSI3PK', AttributeType: 'S' },
      ],
      KeySchema: [
        { AttributeName: 'PK', KeyType: 'HASH' },
        { AttributeName: 'SK', KeyType: 'RANGE' },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'GSI1',
          KeySchema: [{ AttributeName: 'GSI1PK', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
        },
        {
          IndexName: 'GSI2',
          KeySchema: [{ AttributeName: 'GSI2PK', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
        },
        {
          IndexName: 'GSI3',
          KeySchema: [{ AttributeName: 'GSI3PK', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
        },
      ],
      BillingMode: 'PAY_PER_REQUEST', // -> It has no effect locally, but for a real production system I recommend provisioning.
    });
    try {
      const response = await dynamoClient.send(command);
      console.log('table created successfully:', response.TableDescription?.TableName);
    } catch (error) {
      console.error('Error creating table:', error);
    }
  }
}
