import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { env } from '../config/env.js';

export const dynamoClient = new DynamoDBClient({
  endpoint: env.DYNAMODB_ENDPOINT,
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'local',
    secretAccessKey: 'local',
  },
});
