import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';

const envSchema = z.object({
  API_PORT: z.coerce.number().default(4000),
  WEB_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001')
    .transform((v) => v.split(',')),
  MYSQL_HOST: z.string().default('127.0.0.1'),
  MYSQL_PORT: z.coerce.number().default(3307),
  MYSQL_APP_USER: z.string(),
  MYSQL_APP_PASSWORD: z.string(),
  // Off only for local development. Without it the login is not protected.
  MYSQL_TLS: z.stringbool().default(true),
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

export function mysqlConnection() {
  const env = getEnv();
  return {
    host: env.MYSQL_HOST,
    port: env.MYSQL_PORT,
    ...(env.MYSQL_TLS ? { ssl: {} } : { allowPublicKeyRetrieval: true }),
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
