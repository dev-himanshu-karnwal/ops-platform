import { withClient } from '../db';
import { assertLocalDatabase } from '../local';
import { inContainer } from './container';

/** The .env could point at another local server than the container. */
export async function assertSameServer(): Promise<void> {
  assertLocalDatabase();
  const sql = 'SELECT system_identifier FROM pg_control_system()';
  const [container, connected] = await Promise.all([
    inContainer(['psql', '-U', 'postgres', '-d', 'postgres', '-Atc', sql]),
    withClient({ login: 'superuser', tenantId: '' }, async (client) => {
      const { rows } = await client.query(sql);
      return rows[0].system_identifier as string;
    }),
  ]);
  if (container !== connected) {
    throw new Error('.env points to a different server than the container');
  }
}
