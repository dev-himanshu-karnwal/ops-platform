'use client';

import { MAX_REASON, MIN_REASON } from '@ops/contracts';
import { type ReactNode, useState } from 'react';
import { Button, Dialog, Field, fieldClass } from './ui';

/**
 * Asks before an action. With `reason`, the person must also say why. It stays
 * open until the action is done, and shows the error if it fails.
 */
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
  onConfirm: (reason: string) => void | Promise<void>;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const missing = !!reasonLabel && reason.trim().length < MIN_REASON;

  const submit = async () => {
    setTried(true);
    if (missing) return;
    setBusy(true);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch (err) {
      setFailure((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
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
              maxLength={MAX_REASON}
              value={reason}
              aria-invalid={tried && missing}
              onChange={(e) => setReason(e.target.value)}
              className={`${fieldClass} h-auto py-2`}
            />
          </Field>
        )}
        {failure && (
          <p role="alert" className="text-danger">
            {failure}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={danger ? 'danger' : 'primary'}
            disabled={busy}
          >
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
