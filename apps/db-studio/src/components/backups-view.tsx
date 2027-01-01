'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DatabaseBackup, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useConfirm } from './providers';
import { Button, Empty, ErrorText, Skeleton, Spinner } from './ui';

const size = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.ceil(bytes / 1000)} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`;

export function BackupsView() {
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const backups = useQuery({ queryKey: ['backups'], queryFn: api.backups });
  // A failed restore may still have saved a safety backup.
  const onSettled = () => queryClient.invalidateQueries();
  const create = useMutation({
    mutationFn: api.createBackup,
    onSettled,
    onSuccess: ({ name }) =>
      toast.success('Backup saved', { description: name }),
  });
  const restore = useMutation({
    mutationFn: api.restore,
    onSettled,
    onSuccess: ({ safety }) =>
      toast.success('Database restored', {
        description: `The previous data is in ${safety}`,
        duration: 10_000,
      }),
  });
  const busy = create.isPending || restore.isPending;
  const error = backups.error ?? create.error ?? restore.error;

  const ask = async (name: string) => {
    const yes = await confirm({
      title: 'Restore this backup?',
      body: `The whole database goes back to ${name}. Anything added since then is removed, but a backup of the current data is saved first.`,
      action: 'Restore',
    });
    if (!yes) return;
    create.reset();
    restore.mutate(name);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-panel p-2">
        <Button
          variant="primary"
          icon={Plus}
          busy={create.isPending}
          disabled={busy}
          onClick={() => {
            restore.reset();
            create.mutate();
          }}
        >
          {create.isPending ? 'Backing up...' : 'Back up now'}
        </Button>
        <span className="text-xs text-ink3">
          Files are in the project&apos;s backups folder, which Git ignores.
          Delete old ones there.
        </span>
      </div>
      {restore.isPending && (
        <p
          role="status"
          className="flex shrink-0 items-center gap-2 border-b border-line bg-gold/15 px-3 py-2 text-xs text-gold2"
        >
          <Spinner /> Restoring {restore.variables}. Running apps lose their
          connection for a moment.
        </p>
      )}
      {error && <ErrorText>{error.message}</ErrorText>}
      <div className="min-h-0 flex-1 overflow-auto">
        {backups.isPending && <Skeleton rows={4} />}
        {backups.data?.length === 0 && (
          <Empty icon={DatabaseBackup} title="No backups yet">
            Take one before you try something risky.
          </Empty>
        )}
        <ul>
          {backups.data?.map((b) => (
            <li
              key={b.name}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-3 py-2 text-xs hover:bg-panel"
            >
              <span className="min-w-60 flex-1 truncate font-mono">
                {b.name}
              </span>
              <span className="text-ink2">
                {new Date(b.createdAt).toLocaleString()}
              </span>
              <span className="w-16 text-right text-ink2">{size(b.bytes)}</span>
              <Button
                icon={RotateCcw}
                busy={restore.isPending && restore.variables === b.name}
                disabled={busy}
                onClick={() => ask(b.name)}
              >
                Restore
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
