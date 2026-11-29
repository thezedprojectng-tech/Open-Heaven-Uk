'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { AdminButton } from './AdminButton';

interface AdminDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  isDirty?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminDrawer({
  open,
  title,
  subtitle,
  onClose,
  isDirty = false,
  footer,
  children,
}: AdminDrawerProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const attemptClose = useCallback(() => {
    if (isDirty) {
      setConfirmDiscard(true);
    } else {
      onClose();
    }
  }, [isDirty, onClose]);

  useEffect(() => {
    if (!open) {
      setConfirmDiscard(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') attemptClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, attemptClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={attemptClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[480px] bg-[var(--a-surface)] border-l border-[var(--a-border)] h-full flex flex-col shadow-2xl admin-drawer-in">
        {/* Sticky Header */}
        <div className="px-6 py-4 border-b border-[var(--a-border)] flex items-start justify-between gap-4 shrink-0 bg-[var(--a-surface)]">
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold text-[var(--a-ink)] admin-page-title truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[13px] text-[var(--a-muted)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={attemptClose}
            aria-label="Close drawer"
            className="p-2 -mr-2 rounded-[8px] text-[var(--a-muted)] hover:bg-[var(--a-bg)] hover:text-[var(--a-ink)] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Unsaved Changes Warning Banner */}
        {confirmDiscard && (
          <div
            className="px-6 py-3 bg-[var(--a-amber-soft)] border-b border-[var(--a-amber)]/30 flex items-center justify-between gap-3 shrink-0"
            role="alert"
          >
            <p className="text-[13px] font-medium text-[var(--a-amber-text)]">
              You have unsaved changes. Discard them?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="px-2.5 py-1 rounded-[6px] text-[12px] font-semibold bg-[var(--a-surface)] text-[var(--a-ink)] border border-[var(--a-border)]"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onClose();
                }}
                className="px-2.5 py-1 rounded-[6px] text-[12px] font-semibold bg-[var(--a-danger)] text-white"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-[var(--a-border)] bg-[var(--a-surface)] shrink-0 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-[12px] border border-[var(--a-border)] bg-[var(--a-surface)] p-6 shadow-2xl space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-[10px] bg-[var(--a-danger-soft)] text-[var(--a-danger)] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-[16px] font-bold text-[var(--a-ink)]">{title}</h3>
            <p className="text-[14px] text-[var(--a-muted)] leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-1">
          <AdminButton variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </AdminButton>
          <AdminButton variant="destructive" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
