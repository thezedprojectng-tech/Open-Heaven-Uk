import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'border border-dashed border-line rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-3 bg-surface/40',
        className
      )}
    >
      <AlertCircle className="h-8 w-8 text-muted/60" aria-hidden="true" />
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <p className="font-body text-sm text-muted max-w-md leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
