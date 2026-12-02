import React from 'react';

export const ADMIN_INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[14px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] transition-colors focus:outline-none focus:border-[var(--a-primary)] focus:ring-2 focus:ring-[var(--a-primary)]/20 disabled:opacity-50';

export const ADMIN_TEXTAREA_CLASS =
  'w-full p-3.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[14px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] transition-colors focus:outline-none focus:border-[var(--a-primary)] focus:ring-2 focus:ring-[var(--a-primary)]/20 disabled:opacity-50';

export const ADMIN_SELECT_CLASS =
  'w-full h-11 px-3 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[14px] text-[var(--a-ink)] transition-colors focus:outline-none focus:border-[var(--a-primary)] focus:ring-2 focus:ring-[var(--a-primary)]/20 disabled:opacity-50';

interface AdminFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  helper?: string;
  error?: string;
  children: React.ReactNode;
}

export function AdminField({
  label,
  htmlFor,
  required,
  helper,
  error,
  children,
}: AdminFieldProps) {
  return (
    <div
      data-field-error={error ? 'true' : undefined}
      className={
        error
          ? 'space-y-1.5 [&_input]:border-[var(--a-danger)] [&_textarea]:border-[var(--a-danger)] [&_select]:border-[var(--a-danger)] [&_input]:ring-2 [&_input]:ring-[var(--a-danger)]/15 [&_textarea]:ring-2 [&_textarea]:ring-[var(--a-danger)]/15 [&_select]:ring-2 [&_select]:ring-[var(--a-danger)]/15'
          : 'space-y-1.5'
      }
    >
      <label
        htmlFor={htmlFor}
        className="block text-[14px] font-medium text-[var(--a-ink)]"
      >
        {label}
        {required && (
          <span className="text-[var(--a-danger)] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="text-[12px] font-medium text-[var(--a-danger-text)]" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="text-[12px] text-[var(--a-muted)]">{helper}</p>
      ) : null}
    </div>
  );
}

export function AdminFormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4 pt-4 first:pt-0 border-t first:border-t-0 border-[var(--a-border)]">
      <legend className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--a-muted)]">
        {title}
      </legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}
