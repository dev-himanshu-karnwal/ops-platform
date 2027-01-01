import { z } from 'zod';

export const LOGINS = ['owner', 'app', 'superuser'] as const;

/** Who a request runs as. A tenant ID is what row-level security filters on. */
export const sessionSchema = z.object({
  login: z.enum(LOGINS),
  tenantId: z.union([z.literal(''), z.uuid()]),
});
export type Session = z.infer<typeof sessionSchema>;

/** Every value travels as the exact text Postgres prints, or null. */
export type Cell = string | null;
const cell = z.string().nullable();

export const querySchema = z.object({
  session: sessionSchema,
  statements: z.array(z.string().min(1)).min(1),
  maxRows: z.number().int().min(1).max(5000),
});

export interface DbError {
  message: string;
  detail?: string;
  hint?: string;
}

export interface StatementResult {
  sql: string;
  ms: number;
  command?: string;
  rowCount?: number | null;
  columns?: string[];
  rows?: Cell[][];
  /** More rows exist than were returned. */
  truncated?: boolean;
  notices: string[];
  error?: DbError;
}

export interface QueryResponse {
  results: StatementResult[];
  /** The script left a transaction open, so its changes were undone. */
  rolledBack: boolean;
}

const tableRef = { schema: z.string().min(1), table: z.string().min(1) };

export const PAGE_SIZE = 100;

export const tableSchema = z.object({
  session: sessionSchema,
  ...tableRef,
  page: z.number().int().min(0),
  sort: z.object({ column: z.string(), desc: z.boolean() }).nullable(),
});

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  hasDefault: boolean;
  /** Postgres always fills this column in itself. */
  generated: boolean;
  primaryKey: boolean;
}

export interface TableResponse {
  columns: ColumnInfo[];
  rows: Cell[][];
  hasMore: boolean;
}

const record = z.record(z.string(), cell);

export const rowSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('insert'),
    session: sessionSchema,
    ...tableRef,
    values: record,
  }),
  z.object({
    action: z.literal('update'),
    session: sessionSchema,
    ...tableRef,
    key: record,
    column: z.string(),
    value: cell,
    /** What the user saw, so a change made meanwhile isn't overwritten. */
    previous: cell,
  }),
  z.object({
    action: z.literal('delete'),
    session: sessionSchema,
    ...tableRef,
    keys: z.array(record).min(1),
  }),
]);
export type RowChange = z.infer<typeof rowSchema>;

export interface TableObject {
  name: string;
  kind: 'table' | 'view';
  columns: string[];
}

export interface FunctionObject {
  name: string;
  args: string;
  definition: string;
}

export interface SchemaObjects {
  name: string;
  tables: TableObject[];
  functions: FunctionObject[];
}

export interface Backup {
  name: string;
  bytes: number;
  createdAt: string;
}
