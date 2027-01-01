'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CircleStop,
  History,
  ListVideo,
  Play,
  Plus,
  Square,
  Terminal,
} from 'lucide-react';
import { type RefObject, useEffect, useRef, useState } from 'react';
import {
  Group,
  type Layout,
  Panel,
  useDefaultLayout,
  useGroupRef,
} from 'react-resizable-panels';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { addHistory, type HistoryEntry, loadHistory } from '@/lib/history';
import { loadText, type QueryTabs, saveText } from '@/lib/query-tabs';
import { dangerOf, splitStatements, statementAt } from '@/lib/sql';
import { useStored } from '@/lib/stored';
import type { SchemaObjects, Session } from '@/lib/types';
import { Editor, type EditorHandle } from './editor';
import { useConfirm } from './providers';
import { Results } from './results';
import {
  Button,
  Divider,
  Empty,
  ErrorText,
  fieldClass,
  Spinner,
  TabStrip,
} from './ui';

/** What every query tab has in common. */
interface Shared {
  maxRows: number;
  setMaxRows: (rows: number) => void;
  history: HistoryEntry[];
  setHistory: (history: HistoryEntry[]) => void;
  layout: ReturnType<typeof useDefaultLayout>;
  lastLayout: RefObject<Layout | null>;
  openQuery: (sql: string) => void;
}

function Running({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="flex items-center gap-2 p-3 text-xs text-ink2 tabular-nums">
      <Spinner />
      Running for {(Math.max(0, now - since) / 1000).toFixed(1)} s
    </p>
  );
}

/** One query tab. It stays mounted while hidden, so its query keeps running. */
function QueryPane({
  id,
  active,
  session,
  objects,
  shared,
}: {
  id: string;
  active: boolean;
  session: Session;
  objects: SchemaObjects[];
  shared: Shared;
}) {
  const { maxRows, setMaxRows, history, setHistory, layout, lastLayout } =
    shared;
  const editor = useRef<EditorHandle>(null);
  const group = useGroupRef();
  const [initialText] = useState(() => loadText(id));
  const [pane, setPane] = useState<'results' | 'history'>('results');
  const [selecting, setSelecting] = useState(false);
  const abort = useRef<AbortController>(null);
  const confirm = useConfirm();
  const queryClient = useQueryClient();

  // Closing the tab stops its query.
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (!active) return;
    // The line under the editor stays where it was in the last tab.
    if (lastLayout.current) group.current?.setLayout(lastLayout.current);
    editor.current?.focus();
  }, [active, group, lastLayout]);

  const run = useMutation({
    mutationFn: (statements: string[]) => {
      abort.current = new AbortController();
      return api.query({ session, statements, maxRows }, abort.current.signal);
    },
    onSettled: (data, error, statements) => {
      const ok = !error && !data?.results.some((r) => r.error);
      setHistory(addHistory(statements.join(';\n'), ok));
      // Anything may have changed, so reload the sidebar and open tables.
      queryClient.invalidateQueries();
    },
  });

  const start = async (statements: string[]) => {
    if (run.isPending) return;
    if (!statements.length) {
      toast.info('Nothing to run here. Put the cursor in a statement.');
      return;
    }
    const risky = statements.flatMap((sql) => {
      const reason = dangerOf(sql);
      return reason ? [`${reason}\n${sql.slice(0, 300)}`] : [];
    });
    if (risky.length) {
      const yes = await confirm({
        title: 'Run this?',
        body: risky.join('\n\n'),
        action: 'Run anyway',
      });
      if (!yes) return;
    }
    setPane('results');
    run.mutate(statements);
  };

  const split = (sql: string) => splitStatements(sql).map((s) => s.text);
  const runCurrent = () => {
    const { text, selection, cursor } = editor.current!;
    if (selection().trim()) return start(split(selection()));
    const statement = statementAt(text(), cursor());
    return start(statement ? [statement.text] : []);
  };
  const runAll = () => start(split(editor.current!.text()));
  const key = navigator.platform.startsWith('Mac') ? '⌘' : 'Ctrl';

  const paneTab = (id: typeof pane, label: string) => (
    <button
      type="button"
      aria-pressed={pane === id}
      onClick={() => setPane(id)}
      className={`border-b-2 px-3 py-2 text-xs transition-colors ${pane === id ? 'border-gold2 text-ink' : 'border-transparent text-ink3 hover:text-ink'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-panel p-2">
        <Button
          variant="primary"
          icon={Play}
          title={
            selecting
              ? 'Run the selected text'
              : 'Run the statement at the cursor'
          }
          busy={run.isPending}
          onClick={runCurrent}
        >
          {selecting ? 'Run selected' : 'Run'}
          <kbd className="font-sans opacity-60">{key} ↵</kbd>
        </Button>
        <Button
          icon={ListVideo}
          title="Run the whole script"
          disabled={run.isPending}
          onClick={runAll}
        >
          Run all
          <kbd className="font-sans text-ink3">{key} ⇧ ↵</kbd>
        </Button>
        {run.isPending && (
          <Button
            variant="danger"
            icon={Square}
            onClick={() => abort.current?.abort()}
          >
            Stop
          </Button>
        )}
        <label className="ml-auto text-xs text-ink2">
          Limit{' '}
          <select
            value={maxRows}
            onChange={(e) => setMaxRows(Number(e.target.value))}
            className={fieldClass}
          >
            {[100, 1000, 5000].map((n) => (
              <option key={n} value={n}>
                {n} rows
              </option>
            ))}
          </select>
        </label>
      </div>
      <Group
        groupRef={group}
        defaultLayout={layout.defaultLayout}
        onLayoutChanged={(next, meta) => {
          if (!active) return;
          lastLayout.current = next;
          layout.onLayoutChanged(next, meta);
        }}
        orientation="vertical"
        className="min-h-0 flex-1"
      >
        <Panel id="editor" defaultSize="45%" minSize={80}>
          <Editor
            ref={editor}
            initialText={initialText}
            objects={objects}
            onChange={(text) => saveText(id, text)}
            onRun={runCurrent}
            onRunAll={runAll}
            onSelecting={setSelecting}
          />
        </Panel>
        <Divider label="Resize the editor" />
        <Panel id="output" minSize={80}>
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 border-b border-line bg-panel">
              {paneTab('results', 'Results')}
              {paneTab('history', `History (${history.length})`)}
            </div>
            <div className="min-h-0 flex-1">
              {pane === 'history' ? (
                history.length ? (
                  <ul className="h-full overflow-auto">
                    {history.map((entry) => (
                      <li key={entry.sql} className="border-b border-line">
                        <button
                          type="button"
                          title="Open in a new tab"
                          className="w-full px-3 py-2 text-left transition-colors hover:bg-hover"
                          onClick={() => shared.openQuery(`${entry.sql};\n`)}
                        >
                          <span className="text-xs text-ink3">
                            {new Date(entry.at).toLocaleString()}
                            {!entry.ok && (
                              <span className="text-danger"> failed</span>
                            )}
                          </span>
                          <pre className="truncate text-xs">{entry.sql}</pre>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty icon={History} title="Nothing has been run yet" />
                )
              ) : run.isPending ? (
                <Running since={run.submittedAt} />
              ) : run.error?.name === 'AbortError' ? (
                <Empty icon={CircleStop} title="Stopped" />
              ) : run.error ? (
                <ErrorText>{run.error.message}</ErrorText>
              ) : run.data ? (
                <Results key={run.submittedAt} response={run.data} />
              ) : (
                <Empty icon={Terminal} title="Results appear here">
                  Press {key} ↵ to run the statement at the cursor.
                </Empty>
              )}
            </div>
          </div>
        </Panel>
      </Group>
    </div>
  );
}

export function SqlView({
  queries,
  session,
  objects,
}: {
  queries: QueryTabs;
  session: Session;
  objects: SchemaObjects[];
}) {
  const { tabs, activeId } = queries;
  const [maxRows, setMaxRows] = useStored('max-rows', 1000);
  const [history, setHistory] = useState(loadHistory);
  const lastLayout = useRef<Layout>(null);
  const layout = useDefaultLayout({
    id: 'db-studio-sql',
    onlySaveAfterUserInteractions: true,
  });
  const confirm = useConfirm();

  const close = async (id: string) => {
    const tab = tabs.find((t) => t.id === id)!;
    const text = loadText(id);
    if (text.trim() && text !== tab.opened) {
      const yes = await confirm({
        title: `Close ${tab.title}?`,
        body: 'Your changes to this query will be lost.',
        action: 'Close',
      });
      if (!yes) return;
    }
    queries.close(id);
  };

  return (
    <div className="flex h-full flex-col">
      <TabStrip
        tabs={tabs.map((t) => ({ id: t.id, label: t.title, name: t.title }))}
        activeId={activeId}
        onSelect={queries.select}
        onClose={close}
      >
        <Button
          variant="ghost"
          icon={Plus}
          title="New query"
          className="mx-1"
          onClick={() => queries.open()}
        />
      </TabStrip>
      <div className="relative min-h-0 flex-1">
        {tabs.map((t) => (
          <div
            key={t.id}
            // "visible" would show through a hidden parent
            className={`absolute inset-0 ${t.id === activeId ? '' : 'invisible'}`}
          >
            <QueryPane
              id={t.id}
              active={t.id === activeId}
              session={session}
              objects={objects}
              shared={{
                maxRows,
                setMaxRows,
                history,
                setHistory,
                layout,
                lastLayout,
                openQuery: queries.open,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
