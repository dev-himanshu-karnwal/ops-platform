import { getEnv } from '@ops/config';

const LOCAL = ['localhost', '127.0.0.1', '::1'];

export function assertLocalDatabase(): void {
  const host = getEnv().DB_HOST;
  if (!LOCAL.includes(host)) {
    throw new Error(`DB Studio only opens local databases, not ${host}`);
  }
}
