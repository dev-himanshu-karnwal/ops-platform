import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import { expect, test } from 'vitest';

test.each([
  "UPDATE platform.admin_activity_log SET action = 'x'",
  'DELETE FROM platform.admin_activity_log',
  'TRUNCATE platform.admin_activity_log',
])('even the owner is refused: %s', async (sql) => {
  const client = new Client(databaseConnection('owner'));
  await client.connect();
  try {
    await client.query('BEGIN');
    await expect(client.query(sql)).rejects.toThrow('can only be added');
  } finally {
    await client.end(); // Rolls back
  }
});
