import { type Client, escapeIdentifier } from 'pg';
import type { RowChange } from '@/lib/types';
import { tableName } from './table-name';

type InsertRow = Extract<RowChange, { action: 'insert' }>;

export async function insertRow(
  client: Client,
  { schema, table, values }: InsertRow,
): Promise<void> {
  const target = tableName(schema, table);
  const entries = Object.entries(values);
  if (!entries.length) {
    await client.query(`INSERT INTO ${target} DEFAULT VALUES`);
    return;
  }
  await client.query(
    `INSERT INTO ${target} (${entries.map(([c]) => escapeIdentifier(c)).join(', ')})
     VALUES (${entries.map((_, i) => `$${i + 1}`).join(', ')})`,
    entries.map(([, value]) => value),
  );
}
