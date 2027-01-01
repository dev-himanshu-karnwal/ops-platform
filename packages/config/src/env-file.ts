import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Loads the nearest .env above the working directory. Real variables win. */
export function loadEnvFile(): void {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const file = join(dir, '.env');
    if (existsSync(file)) return process.loadEnvFile(file);
    if (dir === dirname(dir)) return;
  }
}
