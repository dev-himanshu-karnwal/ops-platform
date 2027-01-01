import type { Client } from 'pg';
import type { Cell, RowChange } from '@/lib/types';
import { columnsOf } from './columns';
import { keyFilter } from './key-filter';
import { tableName } from './table-name';

type DeleteRows = Extract<RowChange, { action: 'delete' }>;

/** Deletes all of the rows or none. */
export async function deleteRows(
  client: Client,
  { schema, table, keys }: DeleteRows,
): Promise<void> {
  const columns = await columnsOf(client, schema, table);
  // An error closes the connection, which undoes the deletes so far.
  await client.query('BEGIN');
  for (const key of keys) {
    const params: Cell[] = [];
    const { rowCount } = await client.query(
      `DELETE FROM ${tableName(schema, table)}
       WHERE ${keyFilter(columns, key, params)}`,
      params,
    );
    if (rowCount !== 1) {
      throw new Error('Nothing deleted: a selected row no longer exists');
    }
  }
  await client.query('COMMIT');
}
