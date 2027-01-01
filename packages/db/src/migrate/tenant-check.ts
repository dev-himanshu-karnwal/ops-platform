import { MODULES } from '@ops/contracts';
import type { Client } from 'pg';

/** Every table with a `tenant_id` must have forced row-level security. */
export async function checkTenantTables(db: Client): Promise<void> {
  const unprotected = await db.query<{ name: string }>(
    `SELECT c.oid::regclass::text AS name
     FROM pg_class c
     JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE c.relkind IN ('r', 'p')
       AND c.relnamespace::regnamespace::text = ANY ($1)
       AND a.attname = 'tenant_id' AND NOT a.attisdropped
       AND NOT (c.relrowsecurity AND c.relforcerowsecurity)`,
    [MODULES],
  );
  if (unprotected.rowCount) {
    const names = unprotected.rows.map((row) => row.name).join(', ');
    throw new Error(`Tenant tables without forced RLS: ${names}`);
  }
}
