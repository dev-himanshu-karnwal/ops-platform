'use client';

import type { Company } from '@/lib/data';
import { useStore } from '@/lib/store';
import { ActionDialog } from './action-dialog';

export function OpenSupportDialog({
  company,
  onClose,
}: {
  company: Company;
  onClose: () => void;
}) {
  const { openSupport } = useStore();
  return (
    <ActionDialog
      title={`View ${company.name}'s data`}
      action="Open for 1 hour"
      reason="Why do you need it?"
      onConfirm={(reason) => openSupport(company, reason)}
      onClose={onClose}
    >
      You can look but not change anything. The company sees your name and this
      reason.
    </ActionDialog>
  );
}
