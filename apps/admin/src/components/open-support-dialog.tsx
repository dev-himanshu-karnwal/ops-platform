'use client';

import type { DummyTenant } from '@/lib/data';
import { useStore } from '@/lib/store';
import { ActionDialog } from './action-dialog';

export function OpenSupportDialog({
  tenant,
  onClose,
}: {
  tenant: DummyTenant;
  onClose: () => void;
}) {
  const { openSupport } = useStore();
  return (
    <ActionDialog
      title={`View ${tenant.name}'s data`}
      action="Open for 1 hour"
      reason="Why do you need it?"
      onConfirm={(reason) => openSupport(tenant, reason)}
      onClose={onClose}
    >
      You can look but not change anything. The tenant sees your name and this
      reason.
    </ActionDialog>
  );
}
