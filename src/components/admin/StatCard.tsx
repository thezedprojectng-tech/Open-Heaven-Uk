'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export type StatTone = 'pink' | 'blue' | 'green' | 'teal' | 'amber' | 'primary';

const TONE_MAP: Record<StatTone, { tileBg: string; tileText: string; linkText: string }> = {
  pink: {
    tileBg: 'bg-[var(--a-pink-soft)]',
    tileText: 'text-[var(--a-pink)]',
    linkText: 'text-[var(--a-pink-text)]',
  },
  blue: {
    tileBg: 'bg-[var(--a-blue-soft)]',
    tileText: 'text-[var(--a-blue)]',
    linkText: 'text-[var(--a-blue-text)]',
  },
  green: {
    tileBg: 'bg-[var(--a-green-soft)]',
    tileText: 'text-[var(--a-green)]',
    linkText: 'text-[var(--a-green-text)]',
  },
  teal: {
    tileBg: 'bg-[var(--a-teal-soft)]',
    tileText: 'text-[var(--a-teal)]',
    linkText: 'text-[var(--a-teal-text)]',
  },
  amber: {
    tileBg: 'bg-[var(--a-amber-soft)]',
    tileText: 'text-[var(--a-amber)]',
    linkText: 'text-[var(--a-amber-text)]',
  },
  primary: {
    tileBg: 'bg-[var(--a-primary-soft)]',
    tileText: 'text-[var(--a-primary)]',
    linkText: 'text-[var(--a-primary)]',
  },
};

interface StatCardProps {
  href: string;
  label: string;
  value: number | string;
  detail: string;
  tone: StatTone;
  icon: React.ReactNode;
}

export function StatCard({ href, label, value, detail, tone, icon }: StatCardProps) {
  const styles = TONE_MAP[tone];
  const isNumeric = typeof value === 'number';
  const [displayNum, setDisplayNum] = useState(isNumeric ? 0 : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplayNum(value);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || value === 0) {
      setDisplayNum(value);
      return;
    }

    let frameId: number;
    const duration = 450;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isNumeric, value]);

  return (
    <Link
      href={href}
      className="admin-stat-card p-5 flex flex-col justify-between gap-4 group focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`w-10 h-10 rounded-[10px] ${styles.tileBg} ${styles.tileText} flex items-center justify-center shrink-0`}>
          {icon}
        </span>
        <ArrowUpRight
          className="w-4 h-4 text-[var(--a-muted)] group-hover:text-[var(--a-ink)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
          aria-hidden="true"
        />
      </div>

      <div className="space-y-1 min-w-0">
        {isNumeric ? (
          <p className="text-[32px] font-bold leading-none text-[var(--a-ink)] tabular-nums">
            {displayNum}
          </p>
        ) : (
          <p className="text-[20px] font-bold leading-snug text-[var(--a-ink)] truncate">
            {value}
          </p>
        )}
        <p className="text-[14px] font-semibold text-[var(--a-ink)]">{label}</p>
        <p className={`text-[12px] font-medium ${styles.linkText} truncate`}>{detail}</p>
      </div>
    </Link>
  );
}
