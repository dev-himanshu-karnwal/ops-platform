'use client';

import { useDisableAdmin } from '@ops/api-client';
import type { Admin } from '@ops/contracts';
import { toast } from 'sonner';
import { ActionDialog } from '../action-dialog';

export function DisableDialog({
  admin,
  onClose,
}: {
  admin: Admin;
  onClose: () => void;
}) {
  const disable = useDisableAdmin(admin.id);
  return (
    <ActionDialog
      title={`Disable ${admin.name}?`}
      action="Disable"
      danger
      onConfirm={async () => {
        await disable.mutateAsync();
        toast.success(`${admin.name} is disabled`);
      }}
      onClose={onClose}
    >
      They are logged out at once and can&apos;t log in again. Their past
      activity stays in the log.
    </ActionDialog>
  );
}
