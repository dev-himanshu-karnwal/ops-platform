import { z } from 'zod';

export const envSchema = z.object({
  API_PORT: z.coerce.number().default(4000),
  WEB_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001')
    .transform((v) => v.split(',')),
  // Changes to admin data are only accepted from this address.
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
  // Runs the admin functions, which the app login can't.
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
