import React from 'react';
import Link from 'next/link';
import { Ministry } from '@/types';
import { Clock, MapPin } from 'lucide-react';

interface MinistryCardProps {
  ministry: Ministry;
}

export function MinistryCard({ ministry }: MinistryCardProps) {
  return (
    <article className="border border-line rounded-2xl p-6 sm:p-7 bg-surface/60 text-ink flex flex-col justify-between hover:border-accent/40 transition-colors shadow-xs">
      <div className="space-y-3">
        <h3 className="font-display text-xl font-bold text-ink tracking-tight">
          <Link href={`/ministries/${ministry.slug}`} className="hover:text-accent transition-colors">
            {ministry.name}
          </Link>
        </h3>
        <p className="font-body text-sm text-muted line-clamp-3 leading-relaxed">
          {ministry.description}
        </p>

        <div className="space-y-1.5 pt-2 text-xs text-muted font-mono">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>{ministry.times}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>{ministry.location}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-line">
        <Link
          href={`/ministries/${ministry.slug}`}
          className="text-xs font-semibold text-ink hover:text-accent transition-colors"
        >
          Learn more &amp; join →
        </Link>
      </div>
    </article>
  );
}
