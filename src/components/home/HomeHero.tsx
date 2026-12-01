'use client';

import React from 'react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { ArrowRight } from 'lucide-react';
import { SiteSettings, ServiceTime } from '@/types';
import { motion, useReducedMotion } from 'motion/react';

interface HomeHeroProps {
  settings: SiteSettings | null;
  serviceTimes: ServiceTime[];
}

export function HomeHero({ settings, serviceTimes }: HomeHeroProps) {
  const shouldReduceMotion = useReducedMotion();

  const sundayService =
    serviceTimes.find((s) => s.day_of_week === 'Sunday') || serviceTimes[0];
  const serviceTimeText = sundayService ? sundayService.start_time : '10:30';
  const locationText = settings
    ? `${settings.address_line1 || 'Edgware'}, ${settings.city || 'London'}`
    : 'Edgware, London';

  const panels = [
    {
      tag: '01 — WELCOME',
      title: 'Welcome',
      description:
        'Whether you are exploring faith for the first time or looking for a church family in Edgware, there is a place for you here.',
      ctaLabel: 'Plan your visit',
      ctaHref: '/im-new',
      primary: true,
    },
    {
      tag: `02 — SUNDAYS AT ${serviceTimeText}`,
      title: 'Sunday Service',
      description: `Join us every Sunday at ${serviceTimeText} at ${locationText} for heartfelt worship, biblical teaching, and Young Saints for children.`,
      ctaLabel: 'What to expect',
      ctaHref: '/im-new#what-to-expect',
      primary: false,
    },
    {
      tag: '03 — COMMUNITY',
      title: 'Grow Together',
      description:
        'Connect midweek in local Home Groups across Edgware and North London to share life, study Scripture, and pray together.',
      ctaLabel: 'Join a group',
      ctaHref: '/home-groups',
      primary: false,
    },
  ];

  return (
    <section className="w-full pt-4 sm:pt-8 pb-12 sm:pb-16" aria-labelledby="hero-title">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Kicker & Heading */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-3"
        >
          <span className="font-mono-meta text-xs font-semibold text-accent tracking-widest block">
            OPEN HEAVENS CHRISTIAN CENTRE · EDGWARE
          </span>
          <h1
            id="hero-title"
            className="font-display font-bold text-ink text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight max-w-4xl"
          >
            Find your people. Grow in faith. Live with purpose.
          </h1>
        </motion.div>

        {/* Panoramic Photo */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, scale: 0.98, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden border border-line shadow-sm bg-surface group"
        >
          {/* TODO: Replace with photography of OHCC congregation and Edgware gathering */}
          <SafeImage
            src="/Hero.avif"
            alt="People and church community gathered together in fellowship"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1440px"
            className="object-cover group-hover:scale-[1.01] transition-transform duration-700 ease-editorial"
          />
        </motion.div>

        {/* Three Static Side-by-Side Panels (Stacked on Mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {panels.map((panel) => (
            <article
              key={panel.title}
              className="rounded-2xl bg-surface/80 border border-line p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <span className="font-mono-meta text-[11px] text-accent font-semibold block">
                  {panel.tag}
                </span>
                <h2 className="font-display font-bold text-ink text-2xl tracking-tight">
                  {panel.title}
                </h2>
                <p className="font-body text-sm text-muted leading-relaxed">
                  {panel.description}
                </p>
              </div>

              <div>
                <Link
                  href={panel.ctaHref}
                  className={
                    panel.primary
                      ? 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-on-accent font-medium text-xs sm:text-sm hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs w-full sm:w-auto'
                      : 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-line bg-paper text-ink font-medium text-xs sm:text-sm hover:bg-surface hover:border-ink/30 hover:-translate-y-0.5 active:translate-y-0 transition-all w-full sm:w-auto'
                  }
                >
                  <span>{panel.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
