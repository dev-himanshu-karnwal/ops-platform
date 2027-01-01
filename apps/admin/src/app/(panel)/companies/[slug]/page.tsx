'use client';

import { ArrowLeft, Ban, Eye, Pencil, RotateCcw, Send } from 'lucide-react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ActionDialog } from '@/components/action-dialog';
import { CompanyData } from '@/components/company-data';
import { EventList } from '@/components/event-list';
import { ModuleSwitches } from '@/components/module-switches';
import { OpenSupportDialog } from '@/components/open-support-dialog';
import {
  Badge,
  Button,
  buttonClass,
  Card,
  Dialog,
  Empty,
  Field,
  fieldClass,
  PageHeader,
} from '@/components/ui';
import {
  type Company,
  DAY,
  INVITATION_DAYS,
  ME,
  MODULES,
  type ModuleId,
  type Owner,
  statusOf,
  TIMEZONES,
} from '@/lib/data';
import { formatDate, plural, timeAgo } from '@/lib/format';
import { useNow, useStore } from '@/lib/store';

const TABS = {
  overview: 'Overview',
  modules: 'Modules',
  data: 'Company data',
  activity: 'Activity',
};

function EditDialog({
  company,
  onClose,
}: {
  company: Company;
  onClose: () => void;
}) {
  const { editCompany } = useStore();
  const [name, setName] = useState(company.name);
  const [timezone, setTimezone] = useState(company.timezone);
  const same = name.trim() === company.name && timezone === company.timezone;
  return (
    <Dialog title="Edit details" onClose={onClose}>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          editCompany(company, name.trim(), timezone);
          onClose();
        }}
      >
        <Field label="Name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Timezone">
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className={fieldClass}
          >
            {TIMEZONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={same || !name.trim()}
          >
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function OwnerRow({ company, owner }: { company: Company; owner: Owner }) {
  const { resendInvitation } = useStore();
  const now = useNow();
  const ended = now - owner.invitedAt > INVITATION_DAYS * DAY;
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-medium">{owner.name}</p>
        <p className="truncate text-xs text-ink3">{owner.email}</p>
      </div>
      {owner.joinedAt ? (
        <span className="text-xs text-ink2">
          Joined {formatDate(owner.joinedAt)}
        </span>
      ) : (
        <>
          <span className={`text-xs ${ended ? 'text-danger' : 'text-gold2'}`}>
            {ended ? 'Invitation ended' : `Invited ${timeAgo(owner.invitedAt)}`}
          </span>
          <Button
            icon={Send}
            onClick={() => resendInvitation(company, owner.email)}
          >
            Send again
          </Button>
        </>
      )}
    </li>
  );
}

export default function CompanyPage() {
  const { slug } = useParams<{ slug: string }>();
  const query = useSearchParams().get('tab') ?? '';
  const tab = (query in TABS ? query : 'overview') as keyof typeof TABS;
  const { companies, support, events, suspend, reactivate, toggleModule } =
    useStore();
  const now = useNow();
  const [dialog, setDialog] = useState<
    'edit' | 'status' | 'support' | ModuleId | null
  >(null);
  const close = () => setDialog(null);

  const company = companies.find((c) => c.slug === slug);
  if (!company) {
    return (
      <Card>
        <Empty>
          There is no company called &quot;{slug}&quot;. It may have been lost
          when the page was refreshed, because this is a prototype.
        </Empty>
        <div className="pb-10 text-center">
          <Link href="/companies" className={buttonClass()}>
            Back to companies
          </Link>
        </div>
      </Card>
    );
  }
  const suspended = company.suspended !== null;
  const viewing = support.some(
    (s) => s.slug === slug && s.admin === ME && s.endsAt > now,
  );
  const details = [
    ['Address', `app.yourdomain.com/${company.slug}`],
    ['Timezone', company.timezone],
    ['Members', company.members.toLocaleString('en-IN')],
    [
      'Modules',
      company.modules.map((m) => MODULES[m].name).join(', ') || 'None',
    ],
    ['Created', formatDate(company.createdAt)],
  ];

  return (
    <>
      <Link
        href="/companies"
        className="mb-3 inline-flex items-center gap-1.5 text-ink2 hover:text-gold2"
      >
        <ArrowLeft size={15} aria-hidden /> Companies
      </Link>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {company.name} <Badge status={statusOf(company)} />
          </span>
        }
      >
        {!viewing && (
          <Button icon={Eye} onClick={() => setDialog('support')}>
            Support access
          </Button>
        )}
        <Button
          variant={suspended ? 'primary' : 'danger'}
          icon={suspended ? RotateCcw : Ban}
          onClick={() => setDialog('status')}
        >
          {suspended ? 'Reactivate' : 'Suspend'}
        </Button>
      </PageHeader>
      {suspended && (
        <p className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-danger">
          Nobody in this company can log in. Reason: {company.suspended}
        </p>
      )}
      <nav
        aria-label="Company"
        className="mb-4 flex overflow-x-auto border-b border-line"
      >
        {Object.entries(TABS).map(([id, label]) => (
          <Link
            key={id}
            href={`/companies/${slug}?tab=${id}`}
            aria-current={tab === id ? 'page' : undefined}
            className={`border-b-2 px-4 py-2.5 whitespace-nowrap transition-colors ${tab === id ? 'border-gold2 font-medium' : 'border-transparent text-ink2 hover:text-ink'}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card
            title="Details"
            action={
              <Button
                variant="ghost"
                icon={Pencil}
                onClick={() => setDialog('edit')}
              >
                Edit
              </Button>
            }
          >
            <dl className="divide-y divide-line">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 px-4 py-3"
                >
                  <dt className="text-ink2">{label}</dt>
                  <dd className="min-w-0 text-right break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title={plural(company.owners.length, 'Owner')}>
            <ul className="divide-y divide-line">
              {company.owners.map((o) => (
                <OwnerRow key={o.email} company={company} owner={o} />
              ))}
            </ul>
          </Card>
        </div>
      )}
      {tab === 'modules' && (
        <Card title="Modules">
          <ModuleSwitches
            on={company.modules}
            onToggle={(id) =>
              // Turning off takes something away from people, so ask first.
              company.modules.includes(id)
                ? setDialog(id)
                : toggleModule(company, id)
            }
          />
        </Card>
      )}
      {tab === 'data' && (
        <CompanyData company={company} onOpen={() => setDialog('support')} />
      )}
      {tab === 'activity' && (
        <Card title="Super admin activity">
          <EventList
            events={events.filter((e) => e.slug === slug)}
            showCompany={false}
          />
        </Card>
      )}

      {dialog === 'edit' && <EditDialog company={company} onClose={close} />}
      {dialog === 'support' && (
        <OpenSupportDialog company={company} onClose={close} />
      )}
      {dialog === 'status' &&
        (suspended ? (
          <ActionDialog
            title={`Reactivate ${company.name}?`}
            action="Reactivate"
            onConfirm={() => reactivate(company)}
            onClose={close}
          >
            Its members can log in again at once.
          </ActionDialog>
        ) : (
          <ActionDialog
            title={`Suspend ${company.name}?`}
            action="Suspend"
            danger
            reason="Why are you suspending it?"
            onConfirm={(reason) => suspend(company, reason)}
            onClose={close}
          >
            {company.members > 0
              ? `${plural(company.members, 'member')} will lose access at once.`
              : 'Nobody has joined yet, so nobody loses access.'}{' '}
            No data is deleted.
          </ActionDialog>
        ))}
      {dialog && dialog in MODULES && (
        <ActionDialog
          title={`Turn off ${MODULES[dialog as ModuleId].name}?`}
          action="Turn off"
          danger
          onConfirm={() => toggleModule(company, dialog as ModuleId)}
          onClose={close}
        >
          {company.name} loses these pages at once. The data is kept, and comes
          back if you turn it on again.
        </ActionDialog>
      )}
    </>
  );
}
