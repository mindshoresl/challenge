import { Router } from 'express';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { dynamoClient } from '../lib/dynamodb.js';
import { redis } from '../lib/redis.js';

const router = Router();

router.get('/health', async (_req, res) => {
  const checks: Record<string, string> = {};

  try {
    await dynamoClient.send(new ListTablesCommand({}));
    checks.dynamodb = 'ok';
  } catch {
    checks.dynamodb = 'error';
  }

  try {
    await redis.ping();
    checks.redis = 'ok';
  } catch {
    checks.redis = 'error';
  }

  const allOk = Object.values(checks).every((s) => s === 'ok');
  res.status(allOk ? 200 : 503).json({ status: allOk ? 'ok' : 'degraded', checks });
});

export default router;
