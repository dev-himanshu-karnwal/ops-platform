import type { Client } from 'pg';
import type { ColumnInfo } from '@/lib/types';

export async function columnsOf(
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
