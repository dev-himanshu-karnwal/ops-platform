'use client';

import dynamic from 'next/dynamic';

// Browser only: the layout is restored from localStorage on the first render.
const Studio = dynamic(
  () => import('@/components/studio').then((m) => m.Studio),
  { ssr: false },
);

export default function Page() {
  return <Studio />;
}
