import { type Client, escapeIdentifier } from 'pg';
import type { z } from 'zod';
import {
  type Cell,
  type ColumnInfo,
  PAGE_SIZE,
  type RowChange,
  type SchemaObjects,
  type TableResponse,
  type tableSchema,
} from '@/lib/types';
import { withClient } from './db';
import { tableName } from './query';

async function columnsOf(
  client: Client,
  schema: string,
  table: string,
): Promise<ColumnInfo[]> {
  const { rows } = await client.query(
    `SELECT a.attname AS name,
            format_type(a.atttypid, a.atttypmod) AS type,
            NOT a.attnotnull AS nullable,
            a.atthasdef OR a.attidentity <> '' AS has_default,
            a.attgenerated <> '' OR a.attidentity = 'a' AS generated,
            coalesce(a.attnum = ANY (i.indkey), false) AS primary_key
     FROM pg_attribute a
     JOIN pg_class c ON c.oid = a.attrelid
     JOIN pg_namespace n ON n.oid = c.relnamespace
     LEFT JOIN pg_index i ON i.indrelid = c.oid AND i.indisprimary
     WHERE n.nspname = $1 AND c.relname = $2
       AND a.attnum > 0 AND NOT a.attisdropped
     ORDER BY a.attnum`,
    [schema, table],
  );
  if (!rows.length) throw new Error(`${schema}.${table} does not exist`);
  return rows.map((r) => ({
    name: r.name,
    type: r.type,
    nullable: r.nullable === 't',
    hasDefault: r.has_default === 't',
    generated: r.generated === 't',
    primaryKey: r.primary_key === 't',
  }));
}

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

/** Builds `a = $1 AND b = $2` for a full primary key. */
function keyFilter(
  columns: ColumnInfo[],
  key: Record<string, Cell>,
  params: Cell[],
): string {
  const keys = columns.filter((c) => c.primaryKey);
  if (!keys.length) throw new Error('This table has no primary key');
  return keys
    .map(({ name }) => {
      const value = key[name];
      if (value == null) throw new Error(`Missing key column ${name}`);
      return `${escapeIdentifier(name)} = $${params.push(value)}`;
    })
    .join(' AND ');
}

export function changeRows(change: RowChange): Promise<void> {
  const { session, schema, table } = change;
  const target = tableName(schema, table);
  return withClient(session, async (client) => {
    const columns = await columnsOf(client, schema, table);

    if (change.action === 'insert') {
      const entries = Object.entries(change.values);
      if (!entries.length) {
        await client.query(`INSERT INTO ${target} DEFAULT VALUES`);
        return;
      }
      await client.query(
        `INSERT INTO ${target} (${entries.map(([c]) => escapeIdentifier(c)).join(', ')})
         VALUES (${entries.map((_, i) => `$${i + 1}`).join(', ')})`,
        entries.map(([, value]) => value),
      );
      return;
    }

    if (change.action === 'update') {
      const params: Cell[] = [change.value, change.previous];
      const column = escapeIdentifier(change.column);
      const { rowCount } = await client.query(
        `UPDATE ${target} SET ${column} = $1
         WHERE ${keyFilter(columns, change.key, params)}
           AND ${column}::text IS NOT DISTINCT FROM $2`,
        params,
      );
      if (rowCount !== 1) {
        throw new Error('Not saved: this row was changed or deleted meanwhile');
      }
      return;
    }

    await client.query('BEGIN'); // all or nothing
    for (const key of change.keys) {
      const params: Cell[] = [];
      const { rowCount } = await client.query(
        `DELETE FROM ${target} WHERE ${keyFilter(columns, key, params)}`,
        params,
      );
      if (rowCount !== 1) {
        throw new Error('Nothing deleted: a selected row no longer exists');
      }
    }
    await client.query('COMMIT');
  });
}

export async function listObjects(client: Client): Promise<SchemaObjects[]> {
  const { rows } = await client.query(
    `SELECT json_agg(json_build_object(
       'name', n.nspname,
       'tables', (
         SELECT coalesce(json_agg(json_build_object(
           'name', c.relname,
           'kind', CASE WHEN c.relkind IN ('r', 'p') THEN 'table' ELSE 'view' END,
           'columns', (
             SELECT coalesce(json_agg(a.attname ORDER BY a.attnum), '[]')
             FROM pg_attribute a
             WHERE a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
           )) ORDER BY c.relname), '[]')
         FROM pg_class c
         WHERE c.relnamespace = n.oid AND c.relkind IN ('r', 'p', 'v', 'm')
       ),
       'functions', (
         SELECT coalesce(json_agg(json_build_object(
           'name', p.proname,
           'args', pg_get_function_identity_arguments(p.oid),
           'definition', pg_get_functiondef(p.oid)
         ) ORDER BY p.proname), '[]')
         FROM pg_proc p
         WHERE p.pronamespace = n.oid AND p.prokind IN ('f', 'p')
       )) ORDER BY n.nspname)::text AS objects
     FROM pg_namespace n
     WHERE n.nspname NOT LIKE 'pg\\_%' AND n.nspname <> 'information_schema'`,
  );
  return JSON.parse(rows[0].objects ?? '[]');
}
