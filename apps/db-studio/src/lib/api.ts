import type {
  Backup,
  DbError,
  QueryResponse,
  RowChange,
  SchemaObjects,
  Session,
  TableResponse,
  querySchema,
  tableSchema,
} from './types';
import type { z } from 'zod';

async function post<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-db-studio': '1' },
    body: JSON.stringify(body),
    signal,
  }).catch((error: Error) => {
    if (error.name === 'AbortError') throw error;
    throw new Error("Can't reach DB Studio. Is `pnpm studio` still running?");
  });
  const data = await res.json();
  if (!res.ok) {
    const { message, detail, hint } = data as DbError;
    throw new Error([message, detail, hint].filter(Boolean).join('\n'));
  }
  return data;
}

export const api = {
  objects: (session: Session) => post<SchemaObjects[]>('objects', { session }),
  query: (input: z.infer<typeof querySchema>, signal: AbortSignal) =>
    post<QueryResponse>('query', input, signal),
  table: (input: z.infer<typeof tableSchema>) =>
    post<TableResponse>('table', input),
  changeRows: (change: RowChange) => post<null>('rows', change),
  backups: () => post<Backup[]>('backups', { action: 'list' }),
  createBackup: () => post<{ name: string }>('backups', { action: 'create' }),
  restore: (name: string) => post<{ safety: string }>('restore', { name }),
};
