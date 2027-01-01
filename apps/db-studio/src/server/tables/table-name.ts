import { escapeIdentifier } from 'pg';

export const tableName = (schema: string, table: string) =>
  `${escapeIdentifier(schema)}.${escapeIdentifier(table)}`;
