'use client';

import {
  useChangePassword,
  useLogoutOthers,
  useMe,
  useSessions,
} from '@ops/api-client';
import { MIN_PASSWORD } from '@ops/contracts';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Empty,
  Field,
  fieldClass,
  PageHeader,
} from '@/components/ui';
import { deviceName } from '@/lib/device';
import { timeAgo } from '@/lib/format';

function PasswordForm() {
  const change = useChangePassword();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [tried, setTried] = useState(false);
  const currentError = !current && 'Enter your current password.';
  const nextError =
    next.length < MIN_PASSWORD
      ? `Use at least ${MIN_PASSWORD} characters.`
      : next === current && 'Choose a different password.';
  return (
    <form
      noValidate
      className="grid gap-4 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (currentError || nextError) return;
        change.mutate(
          { current, next },
          {
            onSuccess: () => {
              setCurrent('');
              setNext('');
              setTried(false);
              toast.success('Password changed');
            },
          },
        );
      }}
    >
      <Field label="Current password" error={tried && currentError}>
        <input
          type="password"
          autoComplete="current-password"
          value={current}
          aria-invalid={tried && !!currentError}
          onChange={(e) => setCurrent(e.target.value)}
          className={fieldClass}
        />
      </Field>
      <Field
        label="New password"
        error={tried && nextError}
        hint={`At least ${MIN_PASSWORD} characters. Other devices are logged out.`}
      >
        <input
          type="password"
          autoComplete="new-password"
          value={next}
          aria-invalid={tried && !!nextError}
          onChange={(e) => setNext(e.target.value)}
          className={fieldClass}
        />
      </Field>
      {change.error && (
        <p role="alert" className="text-danger">
          {change.error.message}
        </p>
      )}
      <div>
        <Button type="submit" variant="primary" disabled={change.isPending}>
          Change password
        </Button>
      </div>
    </form>
  );
}

function Sessions() {
  const sessions = useSessions();
  const logoutOthers = useLogoutOthers();
  return (
    <Card
      title="Where you're logged in"
      action={
        (sessions.data?.length ?? 0) > 1 && (
          <Button
            variant="ghost"
            disabled={logoutOthers.isPending}
            onClick={() =>
              logoutOthers.mutate(undefined, {
                onSuccess: () => toast.success('Other devices logged out'),
                onError: (error) => toast.error(error.message),
              })
            }
          >
            Log out the others
          </Button>
        )
      }
    >
      {sessions.data ? (
        <ul className="divide-y divide-line">
          {sessions.data.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 px-4 py-3">
              <span>
                {deviceName(s.userAgent)}
                <span className="block text-xs text-ink3">{s.ip}</span>
              </span>
              <span className={s.current ? 'text-ok' : 'text-ink2'}>
                {s.current ? 'This device' : timeAgo(s.lastUsedAt.getTime())}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{sessions.error?.message ?? 'Loading...'}</Empty>
      )}
    </Card>
  );
}

export default function AccountPage() {
  const me = useMe().data;
  return (
    <>
      <PageHeader title="My account" about={me && `${me.name} · ${me.email}`} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="Password">
          <PasswordForm />
        </Card>
        <Sessions />
      </div>
    </>
  );
}
