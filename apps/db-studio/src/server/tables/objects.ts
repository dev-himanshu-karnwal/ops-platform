import type { Client } from 'pg';
import type { SchemaObjects } from '@/lib/types';

/** Every schema with its tables, views and functions. */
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
