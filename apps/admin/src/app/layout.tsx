import { ApiProvider } from '@ops/api-client';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = { title: 'Ops Platform Admin' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">
        <ApiProvider>{children}</ApiProvider>
      </body>
    </html>
  );
}
