import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';

const envSchema = z.object({
  API_PORT: z.coerce.number().default(4000),
  WEB_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001')
    .transform((v) => v.split(',')),
  // Changes to super admin data are only accepted from this address.
  ADMIN_ORIGIN: z.string().default('http://localhost:3001'),
  // Off only for local development without HTTPS.
  COOKIE_SECURE: z.stringbool().default(true),
  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: z.coerce.number().default(5433),
  DB_NAME: z.string().default('ops'),
  // Off only for local development.
  DB_TLS: z.stringbool().default(true),
  DB_APP_USER: z.string(),
  DB_APP_PASSWORD: z.string(),
  // Runs the super admin functions, which the app login can't.
  DB_ADMIN_USER: z.string().optional(),
  DB_ADMIN_PASSWORD: z.string().optional(),
  // Only `pnpm db:migrate` needs these. Never give them to a running app.
  DB_OWNER_USER: z.string().optional(),
  DB_OWNER_PASSWORD: z.string().optional(),
  // Only the local DB Studio reads this.
  DB_SUPERUSER_PASSWORD: z.string().optional(),
  REDIS_HOST: z.string().default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().default(6380),
  REDIS_PASSWORD: z.string(),
});
export type Env = z.infer<typeof envSchema>;

/** Loads the nearest .env above the working directory. Real variables win. */
export function loadEnvFile(): void {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const file = join(dir, '.env');
    if (existsSync(file)) return process.loadEnvFile(file);
    if (dir === dirname(dir)) return;
  }
}

let cached: Env | undefined;
export function getEnv(): Env {
  if (!cached) {
    loadEnvFile();
    cached = envSchema.parse(process.env);
  }
  return cached;
}

export type DatabaseRole = 'app' | 'admin' | 'owner' | 'superuser';

/**
 * Complete Postgres connection for one role. `app` may only execute functions,
 * and `admin` only the super admin ones. `owner` creates and owns everything,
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

export function redisConnection() {
  const env = getEnv();
  return {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  };
}
