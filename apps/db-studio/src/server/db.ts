import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import type { DbError, Session } from '@/lib/types';
import { assertLocalDatabase } from './local';

export async function connect(session: Session): Promise<Client> {
  assertLocalDatabase();
  const client = new Client({
    ...databaseConnection(session.login),
    application_name: 'db-studio',
    // Keep every value as the text Postgres sent: no rounding, no time zones.
    types: { getTypeParser: () => (value: unknown) => value } as never,
  });
  // A connection cut by a restore also rejects the running query.
  client.on('error', () => {});
  await client.connect();
  if (session.tenantId) {
    await client.query("SELECT set_config('app.tenant_id', $1, false)", [
      session.tenantId,
    ]);
  }
  return client;
}

export async function withClient<T>(
  session: Session,
  work: (client: Client) => Promise<T>,
): Promise<T> {
  const client = await connect(session);
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

export function toDbError(err: unknown): DbError {
  const e = err as Partial<DbError>;
  return { message: e.message || String(err), detail: e.detail, hint: e.hint };
}
