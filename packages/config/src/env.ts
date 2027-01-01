import { loadEnvFile } from './env-file.js';
import { type Env, envSchema } from './env-schema.js';

let cached: Env | undefined;
export function getEnv(): Env {
  if (!cached) {
    loadEnvFile();
    cached = envSchema.parse(process.env);
  }
  return cached;
}
