import { LoaderCircle, type LucideIcon, X } from 'lucide-react';
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react';
import { Separator } from 'react-resizable-panels';

const VARIANTS = {
  default: 'border-line bg-raised text-ink hover:bg-hover',
  primary: 'border-gold2 bg-gold2 font-medium text-black hover:bg-[#e6c878]',
  danger: 'border-danger/40 bg-danger/10 text-danger hover:bg-danger/20',
  ghost: 'border-transparent text-ink2 hover:bg-hover hover:text-ink',
};

/** Without children it is an icon button, so give it a `title`. */
export function Button({
  variant = 'default',
  icon: Icon,
  busy = false,
  disabled,
  children,
  className = '',
  ...props
}: ComponentProps<'button'> & {
  variant?: keyof typeof VARIANTS;
  icon?: LucideIcon;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      aria-label={children ? undefined : props.title}
      className={`inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-md border text-xs whitespace-nowrap transition-colors active:brightness-90 disabled:cursor-not-allowed disabled:opacity-45 ${children ? 'px-2.5' : 'w-7'} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {busy ? <Spinner /> : Icon && <Icon size={14} aria-hidden />}
      {children}
    </button>
  );
}

export const fieldClass =
  'h-7 rounded-md border border-line bg-raised px-2 text-xs text-ink transition-colors placeholder:text-ink3 hover:border-ink3/60';

export const Spinner = () => (
  <LoaderCircle size={14} className="motion-safe:animate-spin" aria-hidden />
);

export const ErrorText = ({ children }: { children: ReactNode }) => (
  <pre
    role="alert"
    className="m-3 rounded-md border border-danger/30 bg-danger/10 p-3 font-mono text-xs whitespace-pre-wrap text-danger"
  >
    {children}
  </pre>
);

export const Empty = ({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
    <Icon size={28} strokeWidth={1.25} className="text-gold" aria-hidden />
    <p className="font-display font-semibold">{title}</p>
    {children && <div className="max-w-sm text-xs text-ink2">{children}</div>}
  </div>
);

export const Skeleton = ({ rows }: { rows: number }) => (
  <div role="status" aria-label="Loading" className="flex flex-col gap-2 p-3">
    {Array.from({ length: rows }, (_, i) => (
      <div
        key={i}
        className="h-5 rounded bg-raised motion-safe:animate-pulse"
        style={{ width: `${90 - ((i * 17) % 40)}%` }}
      />
    ))}
  </div>
);

/** `children` go after the last tab, such as a button to add one. */
export function TabStrip({
  tabs,
  activeId,
  onSelect,
  onClose,
  children,
}: {
  tabs: { id: string; label: ReactNode; name: string }[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  children?: ReactNode;
}) {
  const activeTab = useRef<HTMLDivElement>(null);
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId]);

  return (
    <div className="flex shrink-0 items-center overflow-x-auto border-b border-line bg-panel">
      {tabs.map(({ id, label, name }) => {
        const current = id === activeId;
        return (
          <div
            key={id}
            ref={current ? activeTab : undefined}
            className={`flex shrink-0 items-center gap-1 border-r border-b-2 border-r-line pr-1.5 ${current ? 'border-b-gold2 bg-bg' : 'border-b-transparent text-ink2 hover:bg-hover'}`}
          >
            <button
              type="button"
              aria-current={current || undefined}
              onClick={() => onSelect(id)}
              className="py-2 pl-3 text-xs whitespace-nowrap"
            >
              {label}
            </button>
            <Button
              variant="ghost"
              icon={X}
              title={`Close ${name}`}
              className="size-5!"
              onClick={() => onClose(id)}
            />
          </div>
        );
      })}
      {children}
    </div>
  );
}

/** Drag to resize, double-click to reset, arrow keys when focused. */
export const Divider = ({ label }: { label: string }) => (
  <Separator
    aria-label={label}
    title="Drag to resize, double-click to reset"
    className="shrink-0 bg-line transition-colors hover:bg-gold2 focus-visible:bg-gold2 aria-[orientation=horizontal]:h-[3px] aria-[orientation=vertical]:w-[3px] data-[separator=active]:bg-gold2"
  />
);
