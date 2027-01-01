'use client';

import {
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  SquareFunction,
  Table2,
  type LucideIcon,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useStored } from '@/lib/stored';
import type { FunctionObject, SchemaObjects, TableObject } from '@/lib/types';
import { Button, ErrorText, fieldClass, Skeleton } from './ui';

function Folder({
  label,
  count,
  open,
  onToggle,
  children,
}: {
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-1 rounded-md px-1.5 py-1.5 text-xs font-medium text-ink2 transition-colors hover:bg-hover hover:text-ink"
      >
        <ChevronRight
          size={14}
          aria-hidden
          className={`shrink-0 transition-transform ${open ? 'rotate-90' : ''}`}
        />
        {label}
        <span className="ml-auto text-ink3 tabular-nums">{count}</span>
      </button>
      {open &&
        (count ? (
          <ul className="mb-2 ml-3 border-l border-line pl-1.5">{children}</ul>
        ) : (
          <p className="mb-2 ml-3 pl-3 text-xs text-ink3">None</p>
        ))}
    </section>
  );
}

const Item = ({
  icon: Icon,
  active = false,
  title,
  onClick,
  children,
}: {
  icon: LucideIcon;
  active?: boolean;
  title: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <li>
    <button
      type="button"
      title={title}
      aria-current={active || undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors ${active ? 'bg-gold/20 text-gold2' : 'text-ink2 hover:bg-hover hover:text-ink'}`}
    >
      <Icon size={14} aria-hidden className="shrink-0 text-ink3" />
      <span className="truncate">{children}</span>
    </button>
  </li>
);

export function Sidebar({
  schemas,
  schema,
  error,
  refreshing,
  activeTable,
  onSchema,
  onTable,
  onFunction,
  onRefresh,
}: {
  schemas: SchemaObjects[] | undefined;
  schema: SchemaObjects | undefined;
  error: Error | null;
  refreshing: boolean;
  /** Name of the open table, if it is in this schema. */
  activeTable: string | undefined;
  onSchema: (name: string) => void;
  onTable: (table: TableObject) => void;
  onFunction: (fn: FunctionObject) => void;
  onRefresh: () => void;
}) {
  const [filter, setFilter] = useState('');
  const [closed, setClosed] = useStored<string[]>('closed-folders', []);
  const search = filter.trim().toLowerCase();
  const found = <T extends { name: string }>(items: T[] = []) =>
    items.filter((item) => item.name.toLowerCase().includes(search));
  const tables = found(schema?.tables.filter((t) => t.kind === 'table'));
  const views = found(schema?.tables.filter((t) => t.kind === 'view'));
  const functions = found(schema?.functions);

  const folder = (label: string, count: number) => ({
    label,
    count,
    // A search opens every folder, so no match stays hidden.
    open: search !== '' || !closed.includes(label),
    onToggle: () =>
      setClosed(
        closed.includes(label)
          ? closed.filter((name) => name !== label)
          : [...closed, label],
      ),
  });
  const tableItem = (t: TableObject) => (
    <Item
      key={t.name}
      icon={t.kind === 'view' ? Eye : Table2}
      title={t.name}
      active={t.name === activeTable}
      onClick={() => onTable(t)}
    >
      {t.name}
    </Item>
  );

  return (
    <aside className="flex h-full flex-col bg-panel">
      <div className="flex flex-col gap-2 border-b border-line p-2">
        <div className="flex gap-1.5">
          <label className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute top-1.5 left-2 text-xs text-ink3">
              schema
            </span>
            <select
              aria-label="Schema"
              value={schema?.name ?? ''}
              disabled={!schemas}
              onChange={(e) => onSchema(e.target.value)}
              className={`${fieldClass} w-full pl-14 font-medium`}
            >
              {schemas?.map((s) => (
                <option key={s.name}>{s.name}</option>
              ))}
            </select>
          </label>
          <Button
            icon={RefreshCw}
            title="Reload tables and functions"
            busy={refreshing}
            onClick={onRefresh}
          />
        </div>
        <label className="relative">
          <Search
            size={13}
            aria-hidden
            className="pointer-events-none absolute top-[7px] left-2 text-ink3"
          />
          <input
            type="search"
            aria-label="Search tables and functions"
            placeholder="Search..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`${fieldClass} w-full pl-7`}
          />
        </label>
      </div>
      <nav className="min-h-0 flex-1 overflow-auto p-1.5">
        {error ? (
          <>
            <ErrorText>{error.message}</ErrorText>
            <Button className="mx-3" onClick={onRefresh}>
              Try again
            </Button>
          </>
        ) : !schemas ? (
          <Skeleton rows={8} />
        ) : search && !tables.length && !views.length && !functions.length ? (
          <p className="p-2 text-xs text-ink2">
            Nothing matches &quot;{filter.trim()}&quot; in {schema?.name}.
          </p>
        ) : (
          <>
            <Folder {...folder('Tables', tables.length)}>
              {tables.map(tableItem)}
            </Folder>
            <Folder {...folder('Views', views.length)}>
              {views.map(tableItem)}
            </Folder>
            <Folder {...folder('Functions', functions.length)}>
              {functions.map((f) => (
                <Item
                  key={`${f.name}(${f.args})`}
                  icon={SquareFunction}
                  title={`${f.name}(${f.args})\nOpen in the SQL editor`}
                  onClick={() => onFunction(f)}
                >
                  {f.name}
                  <span className="text-ink3">({f.args})</span>
                </Item>
              ))}
            </Folder>
          </>
        )}
      </nav>
    </aside>
  );
}
