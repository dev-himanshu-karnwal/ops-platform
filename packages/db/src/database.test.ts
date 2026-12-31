import { randomUUID } from 'node:crypto';
import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { Database } from './database.js';

// Needs `pnpm infra:up` and `pnpm db:migrate`.
const db = new Database();
const a = randomUUID();
const b = randomUUID();
const add = (as: string, body: string, target: string | null = null) =>
  db.callAsTenant(as, 'platform', 'dummy_note_add', [body, target]);
const list = (as: string) => db.callAsTenant(as, 'platform', 'dummy_note_list');

beforeAll(async () => {
  await add(a, 'from A');
  await add(b, 'from B');
});

afterAll(() => db.onApplicationShutdown());

test('a tenant sees only its own rows', async () => {
  expect(await list(a)).toEqual([{ tenant_id: a, body: 'from A' }]);
  expect(await list(b)).toEqual([{ tenant_id: b, body: 'from B' }]);
});

test('no tenant means no rows, also on a reused connection', async () => {
  expect(await db.call('platform', 'dummy_note_list')).toEqual([]);
});

test('a tenant cannot write rows for another tenant', async () => {
  await expect(add(a, 'sneaky', b)).rejects.toThrow('row-level security');
  expect(await list(b)).toHaveLength(1);
});

test('the app role cannot read tables directly', async () => {
  const client = new Client(databaseConnection('app'));
  await client.connect();
  try {
    await expect(
      client.query('SELECT * FROM platform.dummy_note'),
    ).rejects.toThrow('permission denied');
  } finally {
    await client.end();
  }
});
