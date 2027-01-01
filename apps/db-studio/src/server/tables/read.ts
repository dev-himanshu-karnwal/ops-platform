import { escapeIdentifier } from 'pg';
import type { z } from 'zod';
import {
  type Cell,
  PAGE_SIZE,
  type TableResponse,
  type tableSchema,
} from '@/lib/types';
import { withClient } from '../db';
import { columnsOf } from './columns';
import { tableName } from './table-name';

export function readTable({
  session,
  schema,
  table,
  page,
  sort,
}: z.infer<typeof tableSchema>): Promise<TableResponse> {
  return withClient(session, async (client) => {
    const columns = await columnsOf(client, schema, table);
    const keys = columns.filter((c) => c.primaryKey);
    // The key as a tie-breaker keeps pages from overlapping.
    const order = [
      ...(sort
        ? [`${escapeIdentifier(sort.column)} ${sort.desc ? 'DESC' : 'ASC'}`]
        : []),
      ...keys.map((k) => escapeIdentifier(k.name)),
    ];
    const { rows } = await client.query<Cell[]>({
      text: `SELECT ${columns.map((c) => escapeIdentifier(c.name)).join(', ')}
             FROM ${tableName(schema, table)}
             ${order.length ? `ORDER BY ${order.join(', ')}` : ''}
             LIMIT ${PAGE_SIZE + 1} OFFSET ${page * PAGE_SIZE}`,
      rowMode: 'array',
    });
    return {
      columns,
      rows: rows.slice(0, PAGE_SIZE),
      hasMore: rows.length > PAGE_SIZE,
    };
  });
}
