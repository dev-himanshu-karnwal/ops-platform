'use client';

import { Check, CircleStop, CircleX, Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { downloadCsv } from '@/lib/csv';
import type { QueryResponse, StatementResult } from '@/lib/types';
import { cellClass, CellText, Grid } from './grid';
import { Button, Empty, ErrorText } from './ui';

function summary(r: StatementResult): string {
  if (r.error) return 'Failed';
  if (r.truncated) return `First ${r.rows!.length} rows`;
  if (r.columns) return `${r.rows!.length} rows`;
  return r.rowCount == null
    ? (r.command ?? 'Done')
    : `${r.command}: ${r.rowCount} rows`;
}

/** Mount with a new key for each run, so it opens on the latest result. */
export function Results({ response }: { response: QueryResponse }) {
  const { results, rolledBack } = response;
  const [selected, setSelected] = useState(results.length - 1);
  const result = results[selected];
  if (!result) return <Empty icon={CircleStop} title="Stopped" />;
  const { columns, rows } = result;

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b border-line p-1.5">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {results.map((r, i) => (
            <button
              key={i}
              type="button"
              title={r.sql}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={`flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs whitespace-nowrap transition-colors ${i === selected ? 'bg-raised text-ink' : 'text-ink2 hover:bg-hover'}`}
            >
              {r.error ? (
                <CircleX size={13} className="text-danger" aria-hidden />
              ) : (
                <Check size={13} className="text-ok" aria-hidden />
              )}
              {results.length > 1 && `${i + 1}. `}
              {summary(r)}
              <span className="text-ink3">{r.ms} ms</span>
            </button>
          ))}
        </div>
        {columns && (
          <Button
            icon={Download}
            onClick={() => {
              downloadCsv('results.csv', columns, rows!);
              toast.success(`Exported ${rows!.length} rows to results.csv`);
            }}
          >
            CSV
          </Button>
        )}
      </div>
      {rolledBack && (
        <p className="shrink-0 border-b border-line bg-gold/15 px-3 py-2 text-xs text-gold2">
          A transaction was left open, so its changes were undone. Run BEGIN and
          COMMIT together.
        </p>
      )}
      {result.notices.length > 0 && (
        <pre className="max-h-32 shrink-0 overflow-auto border-b border-line px-3 py-2 text-xs whitespace-pre-wrap text-ink2">
          {result.notices.join('\n')}
        </pre>
      )}
      {result.error && (
        <ErrorText>
          {[result.error.message, result.error.detail, result.error.hint]
            .filter(Boolean)
            .join('\n')}
        </ErrorText>
      )}
      {!result.error && !columns && (
        <Empty icon={Check} title={summary(result)} />
      )}
      {columns && (
        <div className="min-h-0 flex-1">
          <Grid
            key={selected}
            columns={columns.map((name, i) => ({
              name,
              head: name,
              texts: () => [name, ...rows!.map((row) => row[i]!)],
            }))}
          >
            {rows!.map((row, i) => (
              <tr key={i} className="hover:bg-panel">
                {row.map((value, j) => (
                  <td key={j} className={cellClass} title={value ?? undefined}>
                    <CellText value={value} />
                  </td>
                ))}
              </tr>
            ))}
          </Grid>
        </div>
      )}
    </div>
  );
}
