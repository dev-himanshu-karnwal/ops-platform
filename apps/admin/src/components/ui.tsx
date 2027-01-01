import type { LucideIcon } from 'lucide-react';
import { X } from 'lucide-react';
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react';
import type { Admin, CompanyStatus } from '@/lib/data';

const VARIANTS = {
  default: 'border-line bg-raised text-ink hover:bg-hover',
  primary:
    'border-primary bg-primary font-medium text-black hover:bg-primary-hover',
  danger: 'border-danger/40 bg-danger/10 text-danger hover:bg-danger/20',
  ghost: 'border-transparent text-ink2 hover:bg-hover hover:text-ink',
};

export const buttonClass = (variant: keyof typeof VARIANTS = 'default') =>
  `inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 text-sm whitespace-nowrap transition-colors active:brightness-90 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]}`;

export const Button = ({
  variant,
  icon: Icon,
  children,
  ...props
}: Omit<ComponentProps<'button'>, 'className'> & {
  variant?: keyof typeof VARIANTS;
  icon?: LucideIcon;
}) => (
  <button type="button" className={buttonClass(variant)} {...props}>
    {Icon && <Icon size={16} aria-hidden />}
    {children}
  </button>
);

export const fieldClass =
  'h-9 rounded-lg border border-line bg-raised px-3 text-sm text-ink transition-colors placeholder:text-ink3 hover:border-ink3/60 aria-invalid:border-danger';

export const Field = ({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | false;
  children: ReactNode;
}) => (
  <label className="flex flex-col gap-1.5">
    <span className="font-medium">{label}</span>
    {children}
    {error ? (
      <span role="alert" className="text-xs text-danger">
        {error}
      </span>
    ) : (
      hint && <span className="text-xs text-ink3">{hint}</span>
    )}
  </label>
);

export const PageHeader = ({
  title,
  about,
  children,
}: {
  title: ReactNode;
  about?: ReactNode;
  children?: ReactNode;
}) => (
  <div className="mb-6 flex flex-wrap items-start gap-x-4 gap-y-3">
    <div className="min-w-0 flex-1 basis-64">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      {about && <p className="mt-1 text-ink2">{about}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const Card = ({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <section className="min-w-0 rounded-xl border border-line bg-panel">
    {title && (
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-2">
        <h2 className="font-display font-semibold">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

const BADGES = {
  active: ['Active', 'bg-ok/15 text-ok'],
  waiting: ['Waiting for Owner', 'bg-gold/20 text-gold2'],
  suspended: ['Suspended', 'bg-danger/15 text-danger'],
  invited: ['Invited', 'bg-gold/20 text-gold2'],
  disabled: ['Disabled', 'bg-hover text-ink2'],
  ended: ['Ended', 'bg-hover text-ink2'],
} as const;
export const Badge = ({
  status,
}: {
  status: CompanyStatus | Admin['status'] | 'ended';
}) => (
  <span
    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${BADGES[status][1]}`}
  >
    {BADGES[status][0]}
  </span>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="px-4 py-10 text-center text-ink2">{children}</p>
);

export const Table = ({
  head,
  children,
}: {
  head: string[];
  children: ReactNode;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-2.5">
      <thead className="border-b border-line text-xs text-ink3">
        <tr>
          {head.map((name) => (
            <th key={name} className="font-medium whitespace-nowrap">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">{children}</tbody>
    </table>
  </div>
);

/** Render it only while it is open. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className="m-auto w-[min(30rem,92vw)] rounded-xl border border-line bg-panel p-5 text-ink shadow-2xl backdrop:bg-black/60"
    >
      <div className="mb-3 flex items-start justify-between gap-4">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="text-ink3 hover:text-ink"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
