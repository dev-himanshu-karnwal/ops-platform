import { type Client, escapeIdentifier } from 'pg';
import type { Cell, RowChange } from '@/lib/types';
import { columnsOf } from './columns';
import { keyFilter } from './key-filter';
import { tableName } from './table-name';

type UpdateCell = Extract<RowChange, { action: 'update' }>;

/** Saves only if the cell still holds the value the user saw. */
export async function updateCell(
  client: Client,
  { schema, table, key, ...change }: UpdateCell,
): Promise<void> {
  const columns = await columnsOf(client, schema, table);
  const params: Cell[] = [change.value, change.previous];
  const column = escapeIdentifier(change.column);
  const { rowCount } = await client.query(
    `UPDATE ${tableName(schema, table)} SET ${column} = $1
     WHERE ${keyFilter(columns, key, params)}
       AND ${column}::text IS NOT DISTINCT FROM $2`,
    params,
  );
  if (rowCount !== 1) {
    throw new Error('Not saved: this row was changed or deleted meanwhile');
  }
}
