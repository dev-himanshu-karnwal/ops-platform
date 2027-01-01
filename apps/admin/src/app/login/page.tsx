'use client';

import { useLogin } from '@ops/api-client';
import { loginSchema } from '@ops/contracts';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button, Field, fieldClass } from '@/components/ui';

export default function LoginPage() {
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const error = problem || login.error?.message;

  const submit = () => {
    const input = loginSchema.safeParse({ email, password });
    setProblem(input.success ? '' : input.error.issues[0]!.message);
    if (!input.success) return;
    login.mutate(input.data, {
      // A full load, so nothing from an earlier login stays in memory
      onSuccess: () => window.location.replace('/'),
    });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="grid w-full max-w-sm gap-4 rounded-xl border border-line bg-panel p-6"
      >
        <Logo />
        <div>
          <h1 className="font-display text-xl font-bold">Log in</h1>
          <p className="mt-1 text-ink2">For platform staff only.</p>
        </div>
        <Field label="Email">
          <input
            type="email"
            autoFocus
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
          />
        </Field>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={login.isPending || login.isSuccess}
        >
          {login.isPending || login.isSuccess ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
    </main>
  );
}
