import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import { themeScript } from '@/lib/theme-script';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = { title: 'Ops Platform Admin' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      // The script below sets data-theme before React starts
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-bg font-sans text-sm text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
