'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CircleStop,
  History,
  ListVideo,
  Play,
  Square,
  Terminal,
} from 'lucide-react';
import { type Ref, useEffect, useRef, useState } from 'react';
import { Group, Panel, useDefaultLayout } from 'react-resizable-panels';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { addHistory, loadHistory } from '@/lib/history';
import { dangerOf, splitStatements, statementAt } from '@/lib/sql';
import { useStored } from '@/lib/stored';
import type { SchemaObjects, Session } from '@/lib/types';
import { Editor, type EditorHandle } from './editor';
import { useConfirm } from './providers';
import { Results } from './results';
import { Button, Divider, Empty, ErrorText, fieldClass, Spinner } from './ui';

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

export function SqlView({
  editor,
  session,
  objects,
}: {
  editor: React.RefObject<EditorHandle | null>;
  session: Session;
  objects: SchemaObjects[];
}) {
  const [maxRows, setMaxRows] = useStored('max-rows', 1000);
  const [history, setHistory] = useState(loadHistory);
  const [pane, setPane] = useState<'results' | 'history'>('results');
  const [selecting, setSelecting] = useState(false);
  const abort = useRef<AbortController>(null);
  const layout = useDefaultLayout({
    id: 'db-studio-sql',
    onlySaveAfterUserInteractions: true,
  });
  const confirm = useConfirm();
  const queryClient = useQueryClient();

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
      <Group {...layout} orientation="vertical" className="min-h-0 flex-1">
        <Panel id="editor" defaultSize="45%" minSize={80}>
          <Editor
            ref={editor as Ref<EditorHandle>}
            objects={objects}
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
                          title="Add to the editor"
                          className="w-full px-3 py-2 text-left transition-colors hover:bg-hover"
                          onClick={() => {
                            editor.current!.append(`${entry.sql};`);
                            toast.success('Added to the editor');
                          }}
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
