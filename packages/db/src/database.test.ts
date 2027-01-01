import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import { afterAll, expect, test } from 'vitest';
import { Database } from './database.js';

// Needs `pnpm infra:up` and `pnpm db:migrate`.
const db = new Database();
afterAll(() => db.onApplicationShutdown());

test('the app can connect', async () => {
  await expect(db.check()).resolves.toBeUndefined();
});

test('the app is refused when it calls a super admin function', async () => {
  await expect(db.call('platform', 'admin_list')).rejects.toThrow(
    'permission denied for function admin_list',
  );
});

test('the app role cannot read tables directly', async () => {
  const client = new Client(databaseConnection('app'));
  await client.connect();
  try {
    await expect(
      client.query('SELECT * FROM platform.tenants'),
    ).rejects.toThrow('permission denied for table');
  } finally {
    await client.end();
  }
});
