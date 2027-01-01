'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ActionDialog } from '@/components/action-dialog';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  fieldClass,
  PageHeader,
  Table,
} from '@/components/ui';
import { type Admin, ME } from '@/lib/data';
import { isEmail, timeAgo } from '@/lib/format';
import { useStore } from '@/lib/store';

function InviteDialog({ onClose }: { onClose: () => void }) {
  const { admins, inviteAdmin } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const address = email.trim().toLowerCase();
  const nameError = !name.trim() && 'Enter a name.';
  const emailError = !isEmail(address)
    ? 'Enter a valid email address.'
    : admins.some((a) => a.email === address) &&
      'This person is already a super admin.';
  return (
    <Dialog title="Invite a super admin" onClose={onClose}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (nameError || emailError) return;
          inviteAdmin(name.trim(), address);
          onClose();
        }}
      >
        <p className="text-ink2">
          They can create and suspend any company, so invite only people you
          trust.
        </p>
        <Field label="Name" error={tried && nameError}>
          <input
            autoFocus
            value={name}
            aria-invalid={tried && !!nameError}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field
          label="Email"
          error={tried && emailError}
          hint="They set a password and 2FA from the invitation."
        >
          <input
            type="email"
            value={email}
            aria-invalid={tried && !!emailError}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Send invitation
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default function AdminsPage() {
  const { admins, setAdminEnabled, resetTwoFactor } = useStore();
  const [inviting, setInviting] = useState(false);
  const [asking, setAsking] = useState<{
    admin: Admin;
    about: 'disable' | '2fa';
  } | null>(null);

  const actions = (a: Admin) => {
    if (a.name === ME)
      return <span className="text-xs text-ink3">This is you</span>;
    if (a.status === 'disabled')
      return <Button onClick={() => setAdminEnabled(a, true)}>Enable</Button>;
    return (
      <span className="inline-flex gap-2">
        {a.twoFactor && (
          <Button onClick={() => setAsking({ admin: a, about: '2fa' })}>
            Reset 2FA
          </Button>
        )}
        <Button
          variant="danger"
          onClick={() => setAsking({ admin: a, about: 'disable' })}
        >
          Disable
        </Button>
      </span>
    );
  };

  return (
    <>
      <PageHeader
        title="Super admins"
        about="People who run the platform. They are separate from company users."
      >
        <Button variant="primary" icon={Plus} onClick={() => setInviting(true)}>
          Invite
        </Button>
      </PageHeader>
      <Card>
        <Table head={['Name', 'Status', '2FA', 'Last login', '']}>
          {admins.map((a) => (
            <tr key={a.email}>
              <td>
                <span className="font-medium whitespace-nowrap">{a.name}</span>
                <span className="block text-xs text-ink3">{a.email}</span>
              </td>
              <td>
                <Badge status={a.status} />
              </td>
              <td className={a.twoFactor ? 'text-ok' : 'text-gold2'}>
                {a.twoFactor ? 'On' : 'Not set up'}
              </td>
              <td className="whitespace-nowrap text-ink2">
                {a.lastLogin ? timeAgo(a.lastLogin) : 'Never'}
              </td>
              <td className="text-right">{actions(a)}</td>
            </tr>
          ))}
        </Table>
      </Card>
      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
      {asking?.about === 'disable' && (
        <ActionDialog
          title={`Disable ${asking.admin.name}?`}
          action="Disable"
          danger
          onConfirm={() => setAdminEnabled(asking.admin, false)}
          onClose={() => setAsking(null)}
        >
          They are logged out at once and can&apos;t log in again. Their past
          activity stays in the log.
        </ActionDialog>
      )}
      {asking?.about === '2fa' && (
        <ActionDialog
          title={`Reset 2FA for ${asking.admin.name}?`}
          action="Reset 2FA"
          danger
          onConfirm={() => resetTwoFactor(asking.admin)}
          onClose={() => setAsking(null)}
        >
          Do this only if they lost their phone, and check with them by voice
          first. They must set it up again at the next login.
        </ActionDialog>
      )}
    </>
  );
}
