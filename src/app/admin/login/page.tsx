'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AdminButton } from '@/components/admin/AdminButton';
import { AdminField, ADMIN_INPUT_CLASS } from '@/components/admin/AdminField';
import { loginAction, requestPasswordResetAction } from '@/lib/actions/auth';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');
  const queryError = searchParams.get('error');

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (reason === 'expired') return 'Your session expired. Please sign in again.';
    if (queryError === 'deactivated') return 'Your staff account has been deactivated.';
    if (queryError === 'unauthorized') return 'Your account does not have staff portal access.';
    if (queryError === 'config') return 'Supabase environment variables are not configured yet.';
    return null;
  });
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      const res = await loginAction({ email, password });
      if (!res.success) {
        setErrorMsg(res.error || 'Sign in failed.');
      } else {
        router.push(res.redirectTo || '/admin');
        router.refresh();
      }
    } catch {
      setErrorMsg('Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      const res = await requestPasswordResetAction(email);
      if (!res.success) {
        setErrorMsg(res.error || 'Unable to send password reset email.');
      } else {
        setInfoMsg(res.message || 'Password reset email sent. Check your inbox.');
      }
    } catch {
      setErrorMsg('Unable to send password reset email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md admin-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <Image
            src="/the-redeemed-christian-church-of-god.webp"
            alt="Open Heavens Christian Centre"
            width={48}
            height={48}
            className="w-12 h-12 object-contain mx-auto rounded-sm"
            priority
          />
          <h1 className="text-[22px] font-bold text-[var(--a-ink)] admin-page-title">
            {mode === 'login' ? 'Open Heavens Staff Login' : 'Reset Staff Password'}
          </h1>
          <p className="text-[13px] text-[var(--a-muted)]">
            {mode === 'login'
              ? 'Sign in with your authorized church administration credentials.'
              : 'Enter your staff email address to receive a password reset link.'}
          </p>
        </div>

        {errorMsg && (
          <div
            className="p-3.5 rounded-[8px] border border-[var(--a-danger)]/30 bg-[var(--a-danger-soft)] text-[var(--a-danger-text)] text-[13px] font-medium"
            role="alert"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            className="p-3.5 rounded-[8px] border border-[var(--a-green)]/30 bg-[var(--a-green-soft)] text-[var(--a-green-text)] text-[13px] font-medium flex items-center gap-2"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{infoMsg}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <AdminField label="Email Address" htmlFor="email" required>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@openheavens.org.uk"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </AdminField>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[14px] font-medium text-[var(--a-ink)]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="text-[12px] font-semibold text-[var(--a-primary)] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            <AdminButton type="submit" variant="primary" loading={loading} className="w-full">
              Sign in to Staff Portal
            </AdminButton>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <AdminField label="Staff Email Address" htmlFor="reset-email" required>
              <div className="relative">
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@openheavens.org.uk"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </AdminField>

            <AdminButton type="submit" variant="primary" loading={loading} className="w-full">
              Send reset link
            </AdminButton>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="w-full flex items-center justify-center gap-1.5 text-[13px] font-medium text-[var(--a-muted)] hover:text-[var(--a-ink)] pt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to sign in</span>
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[var(--a-border)] text-center">
          <Link href="/" className="text-[13px] text-[var(--a-muted)] hover:text-[var(--a-ink)]">
            ← Return to Open Heavens public website
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-4 text-[13px] text-[var(--a-muted)]">
          Loading login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
