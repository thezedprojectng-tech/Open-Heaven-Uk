'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Lock, CheckCircle2 } from 'lucide-react';
import { AdminButton } from '@/components/admin/AdminButton';
import { AdminField, ADMIN_INPUT_CLASS } from '@/components/admin/AdminField';
import { changePasswordAction } from '@/lib/actions/auth';

export default function ForceChangePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await changePasswordAction({ password, confirmPassword });
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to update password.');
      } else {
        setDone(true);
        setTimeout(() => {
          router.push('/admin');
          router.refresh();
        }, 1200);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-12">
      <div className="admin-card p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex w-11 h-11 rounded-[10px] bg-[var(--a-amber-soft)] text-[var(--a-amber)] items-center justify-center">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-[22px] font-bold text-[var(--a-ink)] admin-page-title">
            Password Change Required
          </h1>
          <p className="text-[13px] text-[var(--a-muted)]">
            For security, you must change the initial setup password before using the Staff Portal.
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

        {done ? (
          <div className="p-4 rounded-[8px] bg-[var(--a-green-soft)] text-[var(--a-green-text)] text-[13px] font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Password updated! Redirecting to dashboard...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <AdminField label="New Password (min 8 characters)" htmlFor="pw" required>
              <div className="relative">
                <input
                  id="pw"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </AdminField>

            <AdminField label="Confirm New Password" htmlFor="pw2" required>
              <div className="relative">
                <input
                  id="pw2"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </AdminField>

            <AdminButton type="submit" variant="primary" loading={loading} className="w-full">
              Save new password
            </AdminButton>
          </form>
        )}
      </div>
    </div>
  );
}
