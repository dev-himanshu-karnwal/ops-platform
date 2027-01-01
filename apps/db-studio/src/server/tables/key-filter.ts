import { escapeIdentifier } from 'pg';
import type { Cell, ColumnInfo } from '@/lib/types';

/** Builds `a = $1 AND b = $2` for a full primary key. */
export function keyFilter(
  columns: ColumnInfo[],
  key: Record<string, Cell>,
  params: Cell[],
): string {
  const keys = columns.filter((c) => c.primaryKey);
  if (!keys.length) throw new Error('This table has no primary key');
  return keys
    .map(({ name }) => {
      const value = key[name];
      if (value == null) throw new Error(`Missing key column ${name}`);
      return `${escapeIdentifier(name)} = $${params.push(value)}`;
    })
    .join(' AND ');
}
