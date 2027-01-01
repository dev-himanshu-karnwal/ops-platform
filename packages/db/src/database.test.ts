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

test('the app role cannot read tables or run super admin functions', async () => {
  const client = new Client(databaseConnection('app'));
  await client.connect();
  try {
    await expect(
      client.query('SELECT * FROM platform.tenants'),
    ).rejects.toThrow('permission denied for table');
    await expect(
      client.query('SELECT * FROM platform.admin_list()'),
    ).rejects.toThrow('permission denied for function');
  } finally {
    await client.end();
  }
});
