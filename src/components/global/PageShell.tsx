import React from 'react';
import { Breadcrumbs, BreadcrumbItem } from './Breadcrumbs';
import { ComeAsYouAreBanner } from '@/components/home/ComeAsYouAreBanner';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { cn } from '@/lib/utils';

interface PageShellProps {
  title: string;
  description?: string;
  kicker?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  showBanner?: boolean;
}

export function PageShell({
  title,
  description,
  kicker,
  breadcrumbs,
  actions,
  children,
  className,
  showBanner = true,
}: PageShellProps) {
  const derivedKicker =
    kicker ||
    (breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs[breadcrumbs.length - 1].label
      : undefined);

  return (
    <main id="main-content" className="flex-1 flex flex-col bg-paper overflow-x-clip">
      {/* Editorial Header Band matching Home, Events, Watch & Contact */}
      <section className="w-full pt-4 sm:pt-8 pb-10 sm:pb-14 border-b border-line">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal y={14}>
            {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-4xl">
                {derivedKicker && (
                  <span className="font-mono-meta text-xs font-semibold text-accent tracking-widest uppercase block">
                    {derivedKicker}
                  </span>
                )}
                <h1 className="font-display font-bold text-ink text-[clamp(2.25rem,5vw,4rem)] leading-[1.08] tracking-tight">
                  {title}
                  <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-4" aria-hidden="true" />
                </h1>
                {description && (
                  <p className="font-body text-base sm:text-lg text-muted max-w-2xl leading-relaxed pt-1">
                    {description}
                  </p>
                )}
              </div>
              {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Main Content */}
      <div className={cn('max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full flex-1', className)}>
        <ScrollReveal delay={0.08} y={20}>
          {children}
        </ScrollReveal>
      </div>

      {showBanner && <ComeAsYouAreBanner />}
    </main>
  );
}
