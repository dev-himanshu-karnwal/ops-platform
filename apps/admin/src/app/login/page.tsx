'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button, Field, fieldClass } from '@/components/ui';
import { isEmail } from '@/lib/format';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'password' | 'code'>('password');
  const [error, setError] = useState('');

  const submit = () => {
    if (step === 'password') {
      if (!isEmail(email.trim()) || !password) {
        setError('Enter your email and password.');
        return;
      }
      setError('');
      setStep('code');
    } else if (/^\d{6}$/.test(code)) {
      router.push('/');
    } else {
      setError('Enter the 6 digits from your app.');
    }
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
          <h1 className="font-display text-xl font-bold">
            {step === 'password' ? 'Log in' : 'Enter your code'}
          </h1>
          <p className="mt-1 text-ink2">
            {step === 'password'
              ? 'For platform staff only.'
              : 'Open your authenticator app and type the 6-digit code.'}
          </p>
        </div>
        {step === 'password' ? (
          <>
            <Field label="Email">
              <input
                key="email"
                type="email"
                autoFocus
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
              />
            </Field>
          </>
        ) : (
          <Field label="Code">
            <input
              key="code"
              autoFocus
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className={`${fieldClass} text-center text-lg tracking-[0.5em]`}
            />
          </Field>
        )}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary">
          {step === 'password' ? 'Continue' : 'Log in'}
        </Button>
        {step === 'code' && (
          <Button
            variant="ghost"
            onClick={() => {
              setStep('password');
              setCode('');
              setError('');
            }}
          >
            Back
          </Button>
        )}
        <p className="border-t border-line pt-4 text-xs text-ink3">
          Prototype: any email, password and 6 digits work. Nothing is checked
          or saved, so don&apos;t type a real password.
        </p>
      </form>
    </main>
  );
}
