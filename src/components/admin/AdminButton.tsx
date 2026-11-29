import React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export type AdminButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

const VARIANT_STYLES: Record<AdminButtonVariant, string> = {
  primary:
    'bg-[var(--a-primary)] text-white hover:bg-[var(--a-primary-hover)] border border-transparent shadow-sm',
  secondary:
    'bg-[var(--a-surface)] text-[var(--a-ink)] hover:bg-[var(--a-bg)] border border-[var(--a-border)]',
  ghost:
    'bg-transparent text-[var(--a-ink)] hover:bg-[var(--a-bg)] border border-transparent',
  destructive:
    'bg-[var(--a-danger)] text-white hover:bg-[#B91C1C] border border-transparent shadow-sm',
};

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AdminButtonVariant;
  loading?: boolean;
  icon?: React.ReactNode;
  href?: string;
}

export function AdminButton({
  variant = 'primary',
  loading = false,
  icon,
  href,
  children,
  className = '',
  disabled,
  ...props
}: AdminButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[8px] text-[14px] font-semibold transition-colors whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none ${VARIANT_STYLES[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {icon && <span className="shrink-0 inline-flex">{icon}</span>}
        <span>{children}</span>
      </Link>
    );
  }

  return (
    <button
      type={props.type || 'button'}
      disabled={disabled || loading}
      className={classes}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        icon && <span className="shrink-0 inline-flex">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
}
