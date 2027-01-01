import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import { afterAll, expect, test } from 'vitest';
import { Database } from './database.js';

// Needs `pnpm infra:up` and `pnpm db:migrate`.
const db = new Database();
afterAll(() => db.onApplicationShutdown());

test('the app can call a database function', async () => {
  const rows = await db.call('platform', 'ping');
  expect(rows).toHaveLength(1);
  expect(rows[0]?.module).toBe('platform');
});

test('the app role cannot read tables directly', async () => {
  const client = new Client(databaseConnection('app'));
  await client.connect();
  try {
    await expect(client.query('SELECT * FROM platform.users')).rejects.toThrow(
      'permission denied',
    );
  } finally {
    await client.end();
  }
});
