'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Plus,
  RefreshCw,
  Rows3,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  type Cell,
  type ColumnInfo,
  PAGE_SIZE,
  type RowChange,
  type Session,
} from '@/lib/types';
import { cellClass, CellText, Grid, leadClass } from './grid';
import { useConfirm } from './providers';
import { Button, Empty, ErrorText, Skeleton } from './ui';

function CellEditor({
  value,
  nullable,
  busy,
  onSave,
  onCancel,
}: {
  value: Cell;
  nullable: boolean;
  busy: boolean;
  onSave: (value: Cell) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(value ?? '');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, []);
  return (
    <div
      ref={box}
      className="absolute top-0 left-0 z-[6] w-80 font-sans max-w-[80vw] min-w-full rounded-md border border-gold2 bg-raised p-1.5 shadow-xl"
    >
      <textarea
        autoFocus
        aria-label="New value"
        rows={Math.min(8, Math.max(2, text.split('\n').length))}
        value={text}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!busy) onSave(text);
          }
        }}
        className="block w-full resize-y rounded border border-line bg-bg p-1.5 font-mono text-xs outline-none"
      />
      <div className="mt-1.5 flex items-center gap-1.5">
        <Button
          variant="primary"
          title="Enter. Shift + Enter adds a line"
          busy={busy}
          onClick={() => onSave(text)}
        >
          Save
        </Button>
        {nullable && (
          <Button disabled={busy} onClick={() => onSave(null)}>
            Set NULL
          </Button>
        )}
        <Button variant="ghost" title="Escape" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

const hintFor = (c: ColumnInfo) =>
  c.generated
    ? 'automatic'
    : c.hasDefault
      ? 'default'
      : c.nullable
        ? 'NULL'
        : 'required';

export function TableView({
  session,
  schema,
  table,
  isView,
}: {
  session: Session;
  schema: string;
  table: string;
  isView: boolean;
}) {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ column: string; desc: boolean } | null>(
    null,
  );
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [editing, setEditing] = useState<{ row: number; col: number } | null>(
    null,
  );
  /** Values typed for a new row. Columns not in it keep their default. */
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const confirm = useConfirm();
  const queryClient = useQueryClient();

  const input = { session, schema, table, page, sort };
  const data = useQuery({
    queryKey: ['table', input],
    queryFn: () => api.table(input),
    placeholderData: keepPreviousData,
  });

  const reset = () => {
    setSelected(new Set());
    setEditing(null);
  };
  const change = useMutation({
    mutationFn: (c: RowChange) => api.changeRows(c),
    onSuccess: (_, c) => {
      if (c.action === 'insert') setDraft(null);
      reset();
      toast.success(
        c.action === 'insert'
          ? 'Row added'
          : c.action === 'update'
            ? `${c.column} saved`
            : `${c.keys.length} ${c.keys.length === 1 ? 'row' : 'rows'} deleted`,
      );
      return queryClient.invalidateQueries({ queryKey: ['table'] });
    },
  });

  if (data.error) return <ErrorText>{data.error.message}</ErrorText>;
  if (!data.data) return <Skeleton rows={12} />;

  const { columns, rows, hasMore } = data.data;
  const hasKey = columns.some((c) => c.primaryKey);
  // While the next page loads, the rows on screen are the previous ones.
  const editable =
    hasKey && !isView && !change.isPending && !data.isPlaceholderData;
  const keyOf = (row: Cell[]) =>
    Object.fromEntries(
      columns.flatMap((c, i) => (c.primaryKey ? [[c.name, row[i]!]] : [])),
    );
  const go = (to: number) => {
    reset();
    setPage(to);
  };
  const sortBy = (column: string) => {
    reset();
    setPage(0);
    setSort(
      sort?.column !== column
        ? { column, desc: false }
        : sort.desc
          ? null
          : { column, desc: true },
    );
  };
  const remove = async () => {
    const keys = [...selected].map((i) => keyOf(rows[i]!));
    const yes = await confirm({
      title: `Delete ${keys.length} ${keys.length === 1 ? 'row' : 'rows'} from ${schema}.${table}?`,
      body: "This can't be undone.",
      action: 'Delete',
    });
    if (yes) change.mutate({ action: 'delete', session, schema, table, keys });
  };

  const insert = () =>
    change.mutate({
      action: 'insert',
      session,
      schema,
      table,
      values: draft ?? {},
    });
  const cancelInsert = () => {
    setDraft(null);
    change.reset();
  };

  const head = (c: ColumnInfo) => (
    <>
      <button
        type="button"
        title={`Sort by ${c.name}`}
        onClick={() => sortBy(c.name)}
        className="flex max-w-full items-center gap-1 hover:text-gold2"
      >
        {c.primaryKey && (
          <KeyRound
            size={12}
            className="shrink-0 text-gold2"
            aria-label="Primary key"
          />
        )}
        <span className="truncate">{c.name}</span>
        {sort?.column === c.name &&
          (sort.desc ? (
            <ArrowDown size={12} className="shrink-0" aria-label="descending" />
          ) : (
            <ArrowUp size={12} className="shrink-0" aria-label="ascending" />
          ))}
      </button>
      <div className="truncate font-normal text-ink3">{c.type}</div>
    </>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-panel p-2">
        {draft ? (
          <>
            <Button variant="primary" busy={change.isPending} onClick={insert}>
              Save row
            </Button>
            <Button variant="ghost" onClick={cancelInsert}>
              Cancel
            </Button>
          </>
        ) : (
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              change.reset();
              setDraft({});
            }}
            disabled={isView}
          >
            Add row
          </Button>
        )}
        {selected.size > 0 && (
          <Button
            variant="danger"
            icon={Trash2}
            busy={change.isPending}
            disabled={!editable}
            onClick={remove}
          >
            Delete {selected.size} {selected.size === 1 ? 'row' : 'rows'}
          </Button>
        )}
        <span className="text-xs text-ink3">
          {draft
            ? 'Empty fields use their default.'
            : isView
              ? 'Views are read-only.'
              : hasKey
                ? 'Double-click a cell to edit it.'
                : 'No primary key, so rows can only be added.'}
        </span>
        <div className="ml-auto flex items-center gap-2 text-xs text-ink2 tabular-nums">
          <Button
            icon={ChevronLeft}
            title="Previous page"
            onClick={() => go(page - 1)}
            disabled={page === 0}
          />
          {rows.length
            ? `Rows ${page * PAGE_SIZE + 1}-${page * PAGE_SIZE + rows.length}`
            : 'No rows'}
          <Button
            icon={ChevronRight}
            title="Next page"
            onClick={() => go(page + 1)}
            disabled={!hasMore}
          />
          <Button
            icon={RefreshCw}
            title="Reload rows"
            busy={data.isFetching}
            onClick={() => {
              reset();
              change.reset();
              data.refetch();
            }}
          />
        </div>
      </div>
      {change.error && <ErrorText>{change.error.message}</ErrorText>}
      <div
        className={`min-h-0 flex-1 transition-opacity ${data.isPlaceholderData ? 'opacity-50' : ''}`}
      >
        <Grid
          key={columns.map((c) => c.name).join()}
          remember={`widths:${schema}.${table}`}
          lead={
            <input
              type="checkbox"
              aria-label="Select every row on this page"
              className="align-middle accent-gold2"
              disabled={!editable || !rows.length}
              checked={rows.length > 0 && selected.size === rows.length}
              onChange={(e) =>
                setSelected(new Set(e.target.checked ? rows.keys() : []))
              }
            />
          }
          columns={columns.map((c, i) => ({
            name: c.name,
            head: head(c),
            // Three more characters for the key and sort icons
            texts: () => [`${c.name}   `, c.type, ...rows.map((r) => r[i]!)],
          }))}
        >
          {draft && (
            <tr className="bg-gold/10">
              <td className={leadClass} />
              {columns.map((c, i) => (
                <td key={c.name} className={`${cellClass} px-1!`}>
                  <input
                    aria-label={`New ${c.name}`}
                    autoFocus={i === columns.findIndex((x) => !x.generated)}
                    disabled={c.generated}
                    placeholder={hintFor(c)}
                    value={draft[c.name] ?? ''}
                    onChange={(e) => {
                      const next = { ...draft, [c.name]: e.target.value };
                      // Cleared means "use the default" again
                      if (!e.target.value) delete next[c.name];
                      setDraft(next);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !change.isPending) insert();
                      if (e.key === 'Escape') cancelInsert();
                    }}
                    className="w-full rounded border border-line bg-bg px-1.5 py-0.5 placeholder:text-ink3 disabled:opacity-50"
                  />
                </td>
              ))}
            </tr>
          )}
          {rows.map((row, i) => (
            <tr
              key={i}
              className={`group ${selected.has(i) ? 'bg-gold/10' : 'hover:bg-panel'}`}
            >
              <td className={`${leadClass} z-[5] bg-bg group-hover:bg-panel`}>
                <input
                  type="checkbox"
                  aria-label={`Select row ${i + 1}`}
                  className="align-middle accent-gold2"
                  disabled={!editable}
                  checked={selected.has(i)}
                  onChange={() => {
                    const next = new Set(selected);
                    if (!next.delete(i)) next.add(i);
                    setSelected(next);
                  }}
                />
              </td>
              {row.map((value, j) => {
                const column = columns[j]!;
                const active = editing?.row === i && editing.col === j;
                return (
                  <td
                    key={column.name}
                    className={
                      active
                        ? `${cellClass.replace('truncate', '')} relative`
                        : cellClass
                    }
                    title={active ? undefined : (value ?? undefined)}
                    onDoubleClick={() => {
                      if (active) return;
                      if (column.generated) {
                        toast.info(`Postgres fills in ${column.name} itself`);
                        return;
                      }
                      if (!editable) return;
                      change.reset();
                      setEditing({ row: i, col: j });
                    }}
                  >
                    <CellText value={value} />
                    {active && (
                      <CellEditor
                        value={value}
                        nullable={column.nullable}
                        busy={change.isPending}
                        onCancel={() => {
                          setEditing(null);
                          change.reset();
                        }}
                        onSave={(next) =>
                          next === value
                            ? setEditing(null)
                            : change.mutate({
                                action: 'update',
                                session,
                                schema,
                                table,
                                key: keyOf(row),
                                column: column.name,
                                value: next,
                                previous: value,
                              })
                        }
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </Grid>
        {!rows.length && !draft && (
          <div className="pointer-events-none absolute inset-0 top-24">
            <Empty icon={Rows3} title="No rows">
              {page > 0
                ? 'There is nothing on this page.'
                : 'The table is empty, or this login and tenant can’t see its rows.'}
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
}
