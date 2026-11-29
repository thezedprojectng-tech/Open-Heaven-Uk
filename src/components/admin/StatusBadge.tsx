import React from 'react';

export type BadgeVariant =
  | 'published'
  | 'active'
  | 'resolved'
  | 'draft'
  | 'pending'
  | 'in_progress'
  | 'archived'
  | 'inactive'
  | 'new'
  | 'blue'
  | 'teal'
  | 'danger'
  | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  published: 'bg-[var(--a-green-soft)] text-[var(--a-green-text)]',
  active: 'bg-[var(--a-green-soft)] text-[var(--a-green-text)]',
  resolved: 'bg-[var(--a-green-soft)] text-[var(--a-green-text)]',
  draft: 'bg-[var(--a-amber-soft)] text-[var(--a-amber-text)]',
  pending: 'bg-[var(--a-amber-soft)] text-[var(--a-amber-text)]',
  in_progress: 'bg-[var(--a-amber-soft)] text-[var(--a-amber-text)]',
  archived: 'bg-[#F3F4F6] text-[#4B5563]',
  inactive: 'bg-[#F3F4F6] text-[#4B5563]',
  new: 'bg-[var(--a-pink-soft)] text-[var(--a-pink-text)]',
  blue: 'bg-[var(--a-blue-soft)] text-[var(--a-blue-text)]',
  teal: 'bg-[var(--a-teal-soft)] text-[var(--a-teal-text)]',
  danger: 'bg-[var(--a-danger-soft)] text-[var(--a-danger-text)]',
  neutral: 'bg-[#F3F4F6] text-[#4B5563]',
};

interface StatusBadgeProps {
  status: string;
  variant?: BadgeVariant;
  className?: string;
}

export function StatusBadge({ status, variant, className = '' }: StatusBadgeProps) {
  const normalized = status.toLowerCase().replace(/\s+/g, '_') as BadgeVariant;
  const resolvedVariant = variant || (VARIANT_CLASSES[normalized] ? normalized : 'neutral');
  const label = status.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold capitalize whitespace-nowrap ${VARIANT_CLASSES[resolvedVariant]} ${className}`}
    >
      {label}
    </span>
  );
}
