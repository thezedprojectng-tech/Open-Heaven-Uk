'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  message: string;
}

export function AdminToast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-[12px] border bg-[var(--a-surface)] px-4 py-3.5 shadow-xl flex items-center gap-3 text-[13px] font-medium ${
        isError ? 'border-[var(--a-danger)]/40' : 'border-[var(--a-green)]/40'
      }`}
    >
      <span
        className={`w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 ${
          isError
            ? 'bg-[var(--a-danger-soft)] text-[var(--a-danger)]'
            : 'bg-[var(--a-green-soft)] text-[var(--a-green)]'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
        )}
      </span>
      <span className="flex-1 text-[var(--a-ink)]">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded-[6px] text-[var(--a-muted)] hover:text-[var(--a-ink)] hover:bg-[var(--a-bg)]"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
