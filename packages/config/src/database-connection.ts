import { getEnv } from './env.js';

export type DatabaseRole = 'app' | 'admin' | 'owner' | 'superuser';

/**
 * Complete Postgres connection for one role. `app` may only execute functions,
 * and `admin` only the admin ones. `owner` creates and owns everything,
 * and `superuser` bypasses row-level security, so it is for local tools only.
 */
export function databaseConnection(role: DatabaseRole) {
  const env = getEnv();
  const { user, password } = {
    app: { user: env.DB_APP_USER, password: env.DB_APP_PASSWORD },
    admin: { user: env.DB_ADMIN_USER, password: env.DB_ADMIN_PASSWORD },
    owner: { user: env.DB_OWNER_USER, password: env.DB_OWNER_PASSWORD },
    superuser: { user: 'postgres', password: env.DB_SUPERUSER_PASSWORD },
  }[role];
  if (!user || !password) {
    throw new Error(`Database login for "${role}" is not set`);
  }
  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    ssl: env.DB_TLS,
    user,
    password,
  };
}
