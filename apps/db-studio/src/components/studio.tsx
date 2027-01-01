'use client';

import { useIsFetching, useIsMutating, useQuery } from '@tanstack/react-query';
import {
  DatabaseBackup,
  type LucideIcon,
  PanelLeft,
  Table2,
  Terminal,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  Group,
  Panel,
  useDefaultLayout,
  usePanelRef,
} from 'react-resizable-panels';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useStored } from '@/lib/stored';
import {
  LOGINS,
  type SchemaObjects,
  type Session,
  sessionSchema,
} from '@/lib/types';
import { BackupsView } from './backups-view';
import type { EditorHandle } from './editor';
import { Sidebar } from './sidebar';
import { SqlView } from './sql-view';
import { TableView } from './table-view';
import { Button, Divider, Empty, fieldClass } from './ui';

const LOGIN_LABELS = {
  owner: 'Owner (RLS applies)',
  app: 'App (same as the API)',
  superuser: 'Superuser (sees all rows)',
};
const NO_OBJECTS: SchemaObjects[] = [];

const VIEWS = {
  tables: { label: 'Tables', icon: Table2 },
  sql: { label: 'SQL editor', icon: Terminal },
  backups: { label: 'Backups', icon: DatabaseBackup },
} satisfies Record<string, { label: string; icon: LucideIcon }>;
type View = keyof typeof VIEWS;

interface OpenTable {
  schema: string;
  name: string;
  isView: boolean;
}
const idOf = (t: OpenTable) => `${t.schema}.${t.name}`;

function Progress() {
  const busy = useIsFetching() + useIsMutating() > 0;
  return (
    <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
      {busy && <div className="progress h-full" />}
    </div>
  );
}

function SessionControls({
  session,
  onChange,
}: {
  session: Session;
  onChange: (session: Session) => void;
}) {
  const [tenant, setTenant] = useState('');
  const valid = (id: string) =>
    sessionSchema.shape.tenantId.safeParse(id).success;
  const apply = (value: string) => {
    const tenantId = value.trim();
    setTenant(tenantId);
    if (tenantId === session.tenantId) return;
    if (!valid(tenantId)) {
      toast.error("That isn't a tenant ID. It should be a UUID.");
      return;
    }
    onChange({ ...session, tenantId });
    toast.success(tenantId ? 'Showing one tenant' : 'Tenant cleared');
  };

  return (
    <div className="ml-auto flex min-w-0 items-center gap-2">
      <div className="relative min-w-0">
        <input
          aria-label="View as tenant"
          aria-invalid={!valid(tenant.trim())}
          title="Show only what this tenant can see"
          placeholder="Tenant ID (optional)"
          value={tenant}
          onChange={(e) => setTenant(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          onBlur={() => apply(tenant)}
          className={`${fieldClass} w-72 max-w-full pr-7 aria-invalid:border-danger ${session.tenantId ? 'border-gold text-gold2' : ''}`}
        />
        {tenant && (
          <button
            type="button"
            aria-label="Clear tenant"
            // Keeps the field from applying its old text first
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => apply('')}
            className="absolute top-1.5 right-1.5 text-ink3 hover:text-ink"
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </div>
      <select
        aria-label="Run as"
        title="Database login"
        value={session.login}
        onChange={(e) => {
          const login = e.target.value as Session['login'];
          onChange({ ...session, login });
          toast.success(`Now running as ${login}`);
        }}
        className={`${fieldClass} min-w-0 ${session.login === 'superuser' ? 'border-danger/60 text-danger' : ''}`}
      >
        {LOGINS.map((login) => (
          <option key={login} value={login} className="text-ink">
            {LOGIN_LABELS[login]}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Studio() {
  const [session, setSession] = useState<Session>({
    login: 'owner',
    tenantId: '',
  });
  const [view, setView] = useStored<View>('view', 'tables');
  const [schemaName, setSchemaName] = useStored('schema', '');
  const [tabs, setTabs] = useState<OpenTable[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const editor = useRef<EditorHandle>(null);
  const sidebar = usePanelRef();
  const layout = useDefaultLayout({
    id: 'db-studio-main',
    onlySaveAfterUserInteractions: true,
  });

  const objects = useQuery({
    queryKey: ['objects', session],
    queryFn: () => api.objects(session),
  });
  const schema =
    objects.data?.find((s) => s.name === schemaName) ??
    // Otherwise start with the first one that has more than `_migrations`
    objects.data?.find((s) => s.tables.some((t) => t.name[0] !== '_')) ??
    objects.data?.[0];
  const active = tabs.find((t) => idOf(t) === activeId);

  const openTable = (table: OpenTable) => {
    if (!tabs.some((t) => idOf(t) === idOf(table))) setTabs([...tabs, table]);
    setActiveId(idOf(table));
    setView('tables');
  };
  const closeTable = (id: string) => {
    const index = tabs.findIndex((t) => idOf(t) === id);
    const rest = tabs.toSpliced(index, 1);
    setTabs(rest);
    if (id === activeId) {
      const next = rest[Math.min(index, rest.length - 1)];
      setActiveId(next ? idOf(next) : null);
    }
  };
  const toggleSidebar = () =>
    sidebar.current?.isCollapsed()
      ? sidebar.current.expand()
      : sidebar.current?.collapse();

  // Hidden views keep their size and state, such as a half-typed row.
  const layer = (shown: boolean) =>
    `absolute inset-0 ${shown ? '' : 'invisible'}`;

  return (
    <div className="flex h-screen flex-col">
      <header className="relative flex h-12 shrink-0 items-center gap-3 border-b border-line bg-panel px-3">
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden>
          <path
            d="M12 3 22 21H2Z"
            fill="none"
            stroke="var(--color-gold2)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <h1 className="shrink-0 font-display font-bold">DB Studio</h1>
        <SessionControls session={session} onChange={setSession} />
        <Progress />
      </header>
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Main"
          className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-line bg-panel py-2"
        >
          {(Object.keys(VIEWS) as View[]).map((id) => {
            const { label, icon: Icon } = VIEWS[id];
            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                aria-current={view === id || undefined}
                onClick={() => setView(id)}
                className={`flex size-9 items-center justify-center rounded-lg transition-colors ${view === id ? 'bg-gold/20 text-gold2' : 'text-ink3 hover:bg-hover hover:text-ink'}`}
              >
                <Icon size={18} aria-hidden />
              </button>
            );
          })}
          <button
            type="button"
            title="Show or hide the sidebar"
            aria-label="Show or hide the sidebar"
            onClick={toggleSidebar}
            className="mt-auto flex size-9 items-center justify-center rounded-lg text-ink3 transition-colors hover:bg-hover hover:text-ink"
          >
            <PanelLeft size={18} aria-hidden />
          </button>
        </nav>
        <Group {...layout} className="min-w-0 flex-1">
          <Panel
            id="sidebar"
            panelRef={sidebar}
            defaultSize={250}
            minSize={170}
            maxSize="50%"
            collapsible
            groupResizeBehavior="preserve-pixel-size"
          >
            <Sidebar
              schemas={objects.data}
              schema={schema}
              error={objects.error}
              refreshing={objects.isFetching}
              activeTable={
                view === 'tables' && active?.schema === schema?.name
                  ? active?.name
                  : undefined
              }
              onSchema={setSchemaName}
              onTable={(t) =>
                openTable({
                  schema: schema!.name,
                  name: t.name,
                  isView: t.kind === 'view',
                })
              }
              onFunction={(f) => {
                setView('sql');
                editor.current?.append(`${f.definition.trim()};\n`);
                toast.success(`${f.name} added to the editor`);
              }}
              onRefresh={() => objects.refetch()}
            />
          </Panel>
          <Divider label="Resize the sidebar" />
          <Panel id="content" minSize={320}>
            <main className="relative h-full">
              <div className={layer(view === 'sql')}>
                <SqlView
                  editor={editor}
                  session={session}
                  objects={objects.data ?? NO_OBJECTS}
                />
              </div>
              <div className={`${layer(view === 'tables')} flex flex-col`}>
                {tabs.length > 0 && (
                  <div className="flex shrink-0 overflow-x-auto border-b border-line bg-panel">
                    {tabs.map((t) => {
                      const id = idOf(t);
                      const current = id === activeId;
                      return (
                        <div
                          key={id}
                          className={`flex items-center gap-1 border-r border-b-2 border-r-line pr-1.5 ${current ? 'border-b-gold2 bg-bg' : 'border-b-transparent text-ink2 hover:bg-hover'}`}
                        >
                          <button
                            type="button"
                            aria-current={current || undefined}
                            onClick={() => setActiveId(id)}
                            className="py-2 pl-3 text-xs whitespace-nowrap"
                          >
                            <span className="text-ink3">{t.schema}.</span>
                            {t.name}
                          </button>
                          <Button
                            variant="ghost"
                            icon={X}
                            title={`Close ${id}`}
                            className="size-5!"
                            onClick={() => closeTable(id)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="relative min-h-0 flex-1">
                  {tabs.map((t) => (
                    <div
                      // A new login starts afresh: it may see other rows
                      key={JSON.stringify([session, idOf(t)])}
                      // "visible" would show through a hidden parent
                      className={layer(t === active)}
                    >
                      <TableView
                        session={session}
                        schema={t.schema}
                        table={t.name}
                        isView={t.isView}
                      />
                    </div>
                  ))}
                  {!active && (
                    <Empty icon={Table2} title="Choose a table">
                      Pick one on the left to see and edit its rows.
                    </Empty>
                  )}
                </div>
              </div>
              <div className={layer(view === 'backups')}>
                <BackupsView />
              </div>
            </main>
          </Panel>
        </Group>
      </div>
    </div>
  );
}
