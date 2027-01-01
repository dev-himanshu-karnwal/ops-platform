'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Toaster } from 'sonner';
import { Button } from './ui';

interface Question {
  title: string;
  body: string;
  action: string;
}
type Ask = (question: Question) => Promise<boolean>;

const ConfirmContext = createContext<Ask>(async () => false);
/** Asks before something risky and resolves to true only if the user agrees. */
export const useConfirm = () => useContext(ConfirmContext);

function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<
    (Question & { answer: (yes: boolean) => void }) | null
  >(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ask = useCallback<Ask>(
    (question) => new Promise((answer) => setOpen({ ...question, answer })),
    [],
  );
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const close = (yes: boolean) => {
    open?.answer(yes);
    setOpen(null);
  };

  return (
    <ConfirmContext value={ask}>
      {children}
      {open && (
        <dialog
          ref={dialog}
          onCancel={() => close(false)}
          className="m-auto w-[min(28rem,90vw)] rounded-xl border border-line bg-panel p-5 text-ink shadow-2xl backdrop:bg-black/60"
        >
          <h2 className="mb-2 font-display text-base font-semibold">
            {open.title}
          </h2>
          <p className="mb-5 max-h-60 overflow-auto whitespace-pre-wrap text-ink2">
            {open.body}
          </p>
          <div className="flex justify-end gap-2">
            <Button autoFocus onClick={() => close(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => close(true)}>
              {open.action}
            </Button>
          </div>
        </dialog>
      )}
    </ConfirmContext>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity } },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <ConfirmProvider>{children}</ConfirmProvider>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--color-raised)',
            borderColor: 'var(--color-line)',
            color: 'var(--color-ink)',
          },
        }}
      />
    </QueryClientProvider>
  );
}
