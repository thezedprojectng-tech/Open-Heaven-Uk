import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="py-12 px-6 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-12 h-12 rounded-[12px] bg-[var(--a-bg)] border border-[var(--a-border)] text-[var(--a-muted)] flex items-center justify-center">
        {icon}
      </div>
      <div className="space-y-1 max-w-sm">
        <p className="text-[15px] font-semibold text-[var(--a-ink)]">{title}</p>
        <p className="text-[13px] text-[var(--a-muted)]">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
