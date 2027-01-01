import { load, save } from './stored';

export interface HistoryEntry {
  sql: string;
  at: string;
  ok: boolean;
}

const MAX = 100;

export const loadHistory = () => load<HistoryEntry[]>('history', []);

export function addHistory(sql: string, ok: boolean): HistoryEntry[] {
  const rest = loadHistory().filter((entry) => entry.sql !== sql);
  const entry = { sql, ok, at: new Date().toISOString() };
  const entries = [entry, ...rest].slice(0, MAX);
  save('history', entries);
  return entries;
}
