'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Card, Field, fieldClass, PageHeader } from '@/components/ui';
import { ME } from '@/lib/data';
import { useStore } from '@/lib/store';

const MIN_PASSWORD = 12;
const SESSIONS = [
  {
    id: 1,
    device: 'Chrome on macOS',
    place: 'Delhi, India',
    seen: 'This device',
  },
  { id: 2, device: 'Safari on iPhone', place: 'Delhi, India', seen: '3 h ago' },
  {
    id: 3,
    device: 'Edge on Windows',
    place: 'Pune, India',
    seen: '5 days ago',
  },
];

function PasswordForm() {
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
        setCurrent('');
        setNext('');
        setTried(false);
        toast.success('Password changed (prototype: nothing was saved)');
      }}
    >
      <Field label="Current password" error={tried && currentError}>
        <input
          type="password"
          autoComplete="off"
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
          autoComplete="off"
          value={next}
          aria-invalid={tried && !!nextError}
          onChange={(e) => setNext(e.target.value)}
          className={fieldClass}
        />
      </Field>
      <div>
        <Button type="submit" variant="primary">
          Change password
        </Button>
      </div>
    </form>
  );
}

export default function AccountPage() {
  const me = useStore().admins.find((a) => a.name === ME)!;
  const [sessions, setSessions] = useState(SESSIONS);
  return (
    <>
      <PageHeader title="My account" about={`${me.name} · ${me.email}`} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="Password">
          <PasswordForm />
        </Card>
        <div className="grid gap-4">
          <Card title="Two-factor login (2FA)">
            <p className="p-4 text-ink2">
              <span className="font-medium text-ok">On.</span> Every super admin
              needs it, so it can&apos;t be turned off. If you lose your phone,
              ask another super admin to reset it.
            </p>
          </Card>
          <Card
            title="Where you're logged in"
            action={
              sessions.length > 1 && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSessions(SESSIONS.slice(0, 1));
                    toast.success('Other devices logged out');
                  }}
                >
                  Log out the others
                </Button>
              )
            }
          >
            <ul className="divide-y divide-line">
              {sessions.map((s) => (
                <li key={s.id} className="flex justify-between gap-4 px-4 py-3">
                  <span>
                    {s.device}
                    <span className="block text-xs text-ink3">{s.place}</span>
                  </span>
                  <span className={s.id === 1 ? 'text-ok' : 'text-ink2'}>
                    {s.seen}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
