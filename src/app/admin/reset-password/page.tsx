'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, CheckCircle2 } from 'lucide-react';
import { AdminButton } from '@/components/admin/AdminButton';
import { AdminField, ADMIN_INPUT_CLASS } from '@/components/admin/AdminField';
import { changePasswordAction } from '@/lib/actions/auth';

export default function ResetPasswordPage() {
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
            Set New Password
          </h1>
          <p className="text-[13px] text-[var(--a-muted)]">
            Choose a strong password (minimum 8 characters) for your staff account.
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
            <span>Password updated! Redirecting to the Staff Portal...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <AdminField label="New Password" htmlFor="new-password" required>
              <div className="relative">
                <input
                  id="new-password"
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

            <AdminField label="Confirm New Password" htmlFor="confirm-password" required>
              <div className="relative">
                <input
                  id="confirm-password"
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
              Update password
            </AdminButton>
          </form>
        )}
      </div>
    </div>
  );
}
