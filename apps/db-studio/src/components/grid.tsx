'use client';

import { type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { load, save } from '@/lib/stored';
import type { Cell } from '@/lib/types';
import { fitWidth, MIN_WIDTH } from '@/lib/width';

export const cellClass =
  'truncate border-r border-b border-line px-2.5 py-1.5 font-mono text-xs';
const headClass =
  'sticky top-0 z-10 border-r border-b border-line bg-raised px-2.5 py-1.5 text-left text-xs font-medium';
/** The selection column stays in view while scrolling sideways. */
export const leadClass =
  'sticky left-0 border-r border-b border-line text-center';
const LEAD_WIDTH = 36;

export const CellText = ({ value }: { value: Cell }) =>
  value === null ? <i className="text-ink3">NULL</i> : value;

export interface GridColumn {
  name: string;
  head: ReactNode;
  /** Everything the column shows, to size it. */
  texts: () => Cell[];
}

/** Mount with a new key when the columns change. */
export function Grid({
  columns,
  lead,
  remember,
  children,
}: {
  columns: GridColumn[];
  lead?: ReactNode;
  /** Storage key for the widths the user chose. */
  remember?: string;
  children: ReactNode;
}) {
  const [widths, setWidths] = useState(() => {
    const saved = remember ? load<Record<string, number>>(remember, {}) : {};
    return columns.map((c) => saved[c.name] ?? fitWidth(c.texts(), 320));
  });
  const table = useRef<HTMLTableElement>(null);
  const cols = useRef<(HTMLTableColElement | null)[]>([]);
  const drag = useRef<{ x: number; from: number; to: number } | null>(null);
  const total = (lead ? LEAD_WIDTH : 0) + widths.reduce((a, b) => a + b, 0);

  const resize = (i: number, width: number) => {
    const next = Math.max(MIN_WIDTH, Math.round(width));
    setWidths(widths.with(i, next));
    if (remember) {
      const saved = load<Record<string, number>>(remember, {});
      save(remember, { ...saved, [columns[i]!.name]: next });
    }
  };
  // While dragging, only the DOM changes: re-rendering every row would lag.
  const onMove = (i: number, e: PointerEvent) => {
    if (!drag.current) return;
    const { x, from } = drag.current;
    const to = Math.max(MIN_WIDTH, from + e.clientX - x);
    drag.current.to = to;
    cols.current[i]!.style.width = `${to}px`;
    table.current!.style.width = `${total - from + to}px`;
  };

  return (
    <div className="h-full overflow-auto">
      <table
        ref={table}
        className="table-fixed border-separate border-spacing-0"
        style={{ width: total }}
      >
        <colgroup>
          {lead && <col style={{ width: LEAD_WIDTH }} />}
          {columns.map((_, i) => (
            <col
              key={i}
              ref={(el) => {
                cols.current[i] = el;
              }}
              style={{ width: widths[i] }}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            {lead && (
              <th className={`${leadClass} top-0 z-20 bg-raised`}>{lead}</th>
            )}
            {columns.map((c, i) => (
              <th key={i} className={headClass}>
                <div className="truncate">{c.head}</div>
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={`Width of ${c.name}`}
                  aria-valuenow={widths[i]}
                  tabIndex={0}
                  title="Drag to resize, double-click to fit"
                  className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize touch-none transition-colors hover:bg-gold2 focus-visible:bg-gold2 active:bg-gold2"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    const from = widths[i]!;
                    drag.current = { x: e.clientX, from, to: from };
                  }}
                  onPointerMove={(e) => onMove(i, e)}
                  onLostPointerCapture={() => {
                    const done = drag.current;
                    drag.current = null;
                    if (done && done.to !== done.from) resize(i, done.to);
                  }}
                  onDoubleClick={() => resize(i, fitWidth(c.texts(), 900))}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') resize(i, widths[i]! - 16);
                    else if (e.key === 'ArrowRight') resize(i, widths[i]! + 16);
                    else if (e.key === 'Enter')
                      resize(i, fitWidth(c.texts(), 900));
                    else return;
                    e.preventDefault();
                  }}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
