'use client';

import { type ReactNode, useState } from 'react';
import { Button, Dialog, Field, fieldClass } from './ui';

const MIN_REASON = 10;

/** Asks before an action. With `reason`, the person must also say why. */
export function ActionDialog({
  title,
  children,
  action,
  danger = false,
  reason: reasonLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  children: ReactNode;
  action: string;
  danger?: boolean;
  reason?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const missing = !!reasonLabel && reason.trim().length < MIN_REASON;
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (missing) return;
          onConfirm(reason.trim());
          onClose();
        }}
      >
        <div className="text-ink2">{children}</div>
        {reasonLabel && (
          <Field
            label={reasonLabel}
            error={
              tried && missing && `Write at least ${MIN_REASON} characters.`
            }
          >
            <textarea
              autoFocus
              rows={3}
              value={reason}
              aria-invalid={tried && missing}
              onChange={(e) => setReason(e.target.value)}
              className={`${fieldClass} h-auto py-2`}
            />
          </Field>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={danger ? 'danger' : 'primary'}>
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
