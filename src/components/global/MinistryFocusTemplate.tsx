import React from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/global/PageShell';
import { ArrowRight } from 'lucide-react';

interface FocusItem {
  title: string;
  description: string;
}

interface MinistryFocusTemplateProps {
  title: string;
  description: string;
  breadcrumbLabel: string;
  introHeading: string;
  introParagraphs: string[];
  scriptureQuote?: {
    text: string;
    reference: string;
  };
  whatWeDo: FocusItem[];
  howToGetInvolved: string[];
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
}

export function MinistryFocusTemplate({
  title,
  description,
  breadcrumbLabel,
  introHeading,
  introParagraphs,
  scriptureQuote,
  whatWeDo,
  howToGetInvolved,
  primaryCta,
  secondaryCta,
}: MinistryFocusTemplateProps) {
  return (
    <PageShell
      title={title}
      description={description}
      breadcrumbs={[{ label: 'About', href: '/about' }, { label: breadcrumbLabel }]}
    >
      <div className="space-y-14">
        {/* Intro */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
              {introHeading}
            </h2>
            {introParagraphs.map((p, idx) => (
              <p key={idx} className="font-body text-base text-muted leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          {scriptureQuote && (
            <aside className="lg:col-span-5 rounded-2xl border border-line bg-surface/80 p-6 sm:p-8 space-y-3">
              <blockquote className="font-display text-lg sm:text-xl text-ink leading-snug">
                “{scriptureQuote.text}”
              </blockquote>
              <cite className="font-mono-meta text-xs text-accent font-semibold not-italic block">
                {scriptureQuote.reference}
              </cite>
            </aside>
          )}
        </section>

        {/* What We Do */}
        <section className="space-y-6 pt-8 border-t border-line">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
            What We Do
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whatWeDo.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-line bg-surface/60 p-6 space-y-2.5"
              >
                <h3 className="font-display font-bold text-lg text-ink">{item.title}</h3>
                <p className="font-body text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* How to Get Involved & Enquiry Link */}
        <section className="rounded-2xl border border-line bg-surface/80 p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl text-ink tracking-tight">
              How to Get Involved
            </h2>
            <ul className="space-y-2 text-sm sm:text-base text-muted font-body">
              {howToGetInvolved.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={primaryCta.href}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-on-accent font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors shadow-xs"
            >
              <span>{primaryCta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-line bg-paper text-ink font-medium text-sm hover:bg-surface transition-colors"
              >
                <span>{secondaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
