import { type Client, escapeIdentifier } from 'pg';
import Cursor from 'pg-cursor';
import type {
  Cell,
  QueryResponse,
  Session,
  StatementResult,
} from '@/lib/types';
import { connect, toDbError, withClient } from './db';

const asText = { getTypeParser: () => (value: string) => value };

function runOne(
  client: Client,
  sql: string,
  maxRows: number,
): Promise<Omit<StatementResult, 'sql' | 'ms' | 'notices'>> {
  const cursor = client.query(
    new Cursor<Cell[]>(sql, [], { rowMode: 'array', types: asText as never }),
  );
  return new Promise((resolve, reject) => {
    // One extra row tells us whether there are more.
    cursor.read(maxRows + 1, (err, rows, result) => {
      if (err) return reject(err);
      const truncated = rows.length > maxRows;
      cursor.close().then(() => {
        resolve({
          command: result.command ?? undefined,
          rowCount: truncated ? null : result.rowCount,
          columns: result.fields?.length
            ? result.fields.map((f) => f.name)
            : undefined,
          rows: rows.slice(0, maxRows),
          truncated,
        });
      }, reject);
    });
  });
}

/** Runs statements in order and stops at the first error. */
export async function runStatements(
  session: Session,
  statements: string[],
  maxRows: number,
  signal: AbortSignal,
): Promise<QueryResponse> {
  const client = await connect(session);
  const { rows } = await client.query('SELECT pg_backend_pid() AS pid');
  const pid = rows[0].pid;

  let stopped = signal.aborted;
  const stop = () => {
    stopped = true;
    withClient({ ...session, tenantId: '' }, (c) =>
      c.query('SELECT pg_cancel_backend($1)', [pid]),
    ).catch((err) => console.error('Could not cancel the query', err));
  };
  signal.addEventListener('abort', stop, { once: true });

  let notices: string[] = [];
  client.on('notice', (n) => notices.push(`${n.severity}: ${n.message}`));

  const results: StatementResult[] = [];
  try {
    for (const sql of statements) {
      if (stopped) break;
      notices = [];
      const start = performance.now();
      const base = () => ({
        sql,
        ms: Math.round(performance.now() - start),
        notices,
      });
      try {
        const result = await runOne(client, sql, maxRows);
        results.push({ ...base(), ...result });
      } catch (err) {
        results.push({ ...base(), error: toDbError(err) });
        break;
      }
    }
    // 'I' means idle: no transaction open
    return { results, rolledBack: client.getTransactionStatus() !== 'I' };
  } finally {
    signal.removeEventListener('abort', stop);
    // Closing the connection undoes any transaction left open.
    await client.end();
  }
}

export const tableName = (schema: string, table: string) =>
  `${escapeIdentifier(schema)}.${escapeIdentifier(table)}`;
