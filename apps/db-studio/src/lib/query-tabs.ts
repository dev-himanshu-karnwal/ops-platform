import { useState } from 'react';
import { load, remove, save } from './stored';

export interface QueryTab {
  id: string;
  title: string;
  /** The text it was opened with, to tell whether it was edited. */
  opened: string;
}
interface State {
  tabs: QueryTab[];
  activeId: string;
}

// Each tab's text has its own key, so typing saves only that tab.
const textKey = (id: string) => `query:${id}`;
export const loadText = (id: string) => load(textKey(id), '');
export const saveText = (id: string, sql: string) => save(textKey(id), sql);

function create(tabs: QueryTab[], sql: string, title?: string): QueryTab {
  const used = tabs.map((t) => Number(/^Query (\d+)$/.exec(t.title)?.[1] ?? 0));
  const tab = {
    id: crypto.randomUUID(),
    title: title ?? `Query ${Math.max(0, ...used) + 1}`,
    opened: sql,
  };
  saveText(tab.id, sql);
  return tab;
}

function restore(): State {
  const saved = load<State | null>('query-tabs', null);
  if (saved?.tabs.length) return saved;
  // The text from before there were tabs
  const old = localStorage.getItem('db-studio:editor');
  const tab = create([], old ?? 'SELECT * FROM platform.tenants;\n');
  const state = { tabs: [tab], activeId: tab.id };
  save('query-tabs', state);
  remove('editor');
  return state;
}

/** The open query tabs, remembered in this browser. There is always one. */
export function useQueryTabs() {
  const [state, setState] = useState(restore);
  const { tabs, activeId } = state;
  const update = (next: State) => {
    setState(next);
    save('query-tabs', next);
  };

  return {
    tabs,
    activeId,
    select: (id: string) => update({ tabs, activeId: id }),
    /** With a title, goes back to the tab already opened with this text. */
    open: (sql = '', title?: string) => {
      const existing =
        title && tabs.find((t) => t.title === title && t.opened === sql);
      if (existing) return update({ tabs, activeId: existing.id });
      const tab = create(tabs, sql, title);
      update({ tabs: [...tabs, tab], activeId: tab.id });
    },
    close: (id: string) => {
      const index = tabs.findIndex((t) => t.id === id);
      const rest = tabs.toSpliced(index, 1);
      if (!rest.length) rest.push(create([], ''));
      const next = rest[Math.min(index, rest.length - 1)]!;
      update({ tabs: rest, activeId: id === activeId ? next.id : activeId });
      remove(textKey(id));
    },
  };
}
export type QueryTabs = ReturnType<typeof useQueryTabs>;
