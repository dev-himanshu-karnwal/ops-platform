const UNIQUE_VIOLATION = '23505';

/** Postgres refused a value that must be unique and is already used. */
export const isDuplicate = (err: unknown): boolean =>
  (err as { code?: string }).code === UNIQUE_VIOLATION;
