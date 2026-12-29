import type { ComponentProps, ReactNode } from 'react';

export function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-1 font-medium capitalize">{title}</h2>
      <div className="text-sm text-slate-600">{children}</div>
    </section>
  );
}

export function Button(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50"
      {...props}
    />
  );
}
