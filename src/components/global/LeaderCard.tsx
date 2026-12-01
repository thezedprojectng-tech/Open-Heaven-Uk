import React from 'react';
import { Leader } from '@/types';
import { User } from 'lucide-react';

interface LeaderCardProps {
  leader: Leader;
}

export function LeaderCard({ leader }: LeaderCardProps) {
  return (
    <article className="border border-line rounded-2xl p-6 sm:p-7 bg-surface/60 text-ink flex flex-col items-start gap-4 shadow-xs">
      {/* Photo Placeholder */}
      <div className="w-20 h-20 rounded-2xl border border-line bg-paper flex items-center justify-center text-muted">
        <User className="h-9 w-9" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-lg font-bold text-ink tracking-tight">{leader.name}</h3>
        <p className="font-mono-meta text-xs font-semibold uppercase tracking-wider text-accent">
          {leader.role}
        </p>
        <p className="font-body text-sm text-muted leading-relaxed pt-2">{leader.bio}</p>
      </div>
    </article>
  );
}
