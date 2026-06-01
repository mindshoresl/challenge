import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/lib/dynamodb.js', () => ({
  dynamoClient: { send: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock('../src/config/env.js', () => ({
  env: { WORKSPACE_TABLE: 'test-table' },
}));

vi.mock('node:crypto', () => ({
  randomUUID: () => 'fixed-uuid',
}));

import { createCollection } from '../src/modules/collection/model/collectionEntity.js';

describe('collectionEntity', () => {
  it('Create a collection with the correct data', async () => {
    const result = await createCollection('user-1', {
      name: 'My Collection',
      description: 'Test description',
    });

    expect(result).toMatchObject({
      id: 'fixed-uuid',
      userId: 'user-1',
      name: 'My Collection',
      description: 'Test description',
      itemCount: 0,
    });
    expect(result.createdAt).toBeTruthy();
    expect(result.updatedAt).toBeTruthy();
  });
});
