'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';

export const CopyButton = ({
  text,
  label,
}: {
  text: string;
  label: string;
}) => (
  <button
    type="button"
    aria-label={`Copy ${label}`}
    title={`Copy ${label}`}
    onClick={() =>
      navigator.clipboard.writeText(text).then(
        () => toast.success('Copied'),
        () => toast.error("Your browser didn't allow copying."),
      )
    }
    className="shrink-0 rounded p-1 text-ink3 transition-colors hover:bg-hover hover:text-ink"
  >
    <Copy size={14} aria-hidden />
  </button>
);
