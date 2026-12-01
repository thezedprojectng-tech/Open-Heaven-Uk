import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SiteSettings, ServiceTime, Ministry, BlogPost } from '@/types';
import { Facebook, Instagram, Youtube } from 'lucide-react';

interface FooterProps {
  settings: SiteSettings;
  serviceTimes: ServiceTime[];
  ministries?: Ministry[];
  blogPosts?: BlogPost[];
  totalVisits?: number | null;
}

export function Footer({
  settings,
  serviceTimes,
  ministries = [],
  blogPosts = [],
  totalVisits = null,
}: FooterProps) {
  const currentYear = new Date().getFullYear();
  const addressLine = settings
    ? [settings.address_line1, settings.city, settings.postcode].filter(Boolean).join(', ')
    : 'Edgware, London';
  const phone = settings?.primary_phone || '+44 (0)20 8952 1234';
  const phoneHref = `tel:${phone.replace(/[^+\d]/g, '')}`;
  const email = settings?.contact_email || 'info@openheavens.org.uk';

  const featuredMinistries = ministries.slice(0, 5);
  const latestPosts = blogPosts.slice(0, 5);

  return (
    <footer
      className="on-dark w-full bg-[var(--paper)] text-paper-on-dark/90 border-t border-[var(--accent)]/30 shadow-lg mt-auto"
      role="contentinfo"
    >
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* 5-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 pb-14 border-b border-line-on-dark">
          {/* Column 1: About blurb with logo & socials (3 cols) */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Open Heavens Christian Centre – Home">
              <Image
                src="/the-redeemed-christian-church-of-god.webp"
                alt="Open Heavens Christian Centre"
                width={48}
                height={48}
                className="shrink-0 rounded-sm object-contain"
              />
              <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-paper-on-dark tracking-tight">
                {settings?.church_name || 'Open Heavens Christian Centre'}
              </h2>
            </Link>
            <p className="text-xs sm:text-sm text-muted-on-dark font-body leading-relaxed max-w-xs">
              A Bible-believing Christian church in Edgware, London — learning to follow Jesus together, care for our neighbours, and serve our community.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings?.social_facebook || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2 rounded-lg border border-line-on-dark text-paper-on-dark/80 hover:text-paper-on-dark hover:bg-surface-dark transition-colors"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={settings?.social_instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-lg border border-line-on-dark text-paper-on-dark/80 hover:text-paper-on-dark hover:bg-surface-dark transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={settings?.social_youtube || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="p-2 rounded-lg border border-line-on-dark text-paper-on-dark/80 hover:text-paper-on-dark hover:bg-surface-dark transition-colors"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="text-[11px] font-mono text-muted-on-dark pt-1">
              Registered Charity No. {settings?.charity_number || '1138247'}
            </p>
          </div>

          {/* Column 2: OUR MINISTRIES (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="font-mono-meta text-[11px] text-muted-on-dark font-semibold tracking-wider block">
              OUR MINISTRIES
            </span>
            <ul className="space-y-2 text-xs sm:text-sm">
              {featuredMinistries.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/ministries/${m.slug}`}
                    className="text-paper-on-dark/90 hover:text-paper-on-dark transition-colors"
                  >
                    {m.name}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/ministries"
                  className="text-accent hover:underline font-medium transition-colors"
                >
                  View all ministries
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: GET IN TOUCH (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="font-mono-meta text-[11px] text-muted-on-dark font-semibold tracking-wider block">
              GET IN TOUCH
            </span>
            <ul className="space-y-2 text-xs sm:text-sm text-paper-on-dark/90">
              <li>{addressLine}</li>
              <li>
                <a href={phoneHref} className="hover:text-paper-on-dark transition-colors">
                  {phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${email}`} className="hover:text-paper-on-dark transition-colors break-all">
                  {email}
                </a>
              </li>
              <li className="pt-1">
                <Link href="/contact" className="text-accent hover:underline font-medium">
                  Contact us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: SERVICE TIMES (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="font-mono-meta text-[11px] text-muted-on-dark font-semibold tracking-wider block">
              SERVICE TIMES
            </span>
            <ul className="space-y-2.5 text-xs sm:text-sm text-paper-on-dark/90">
              {serviceTimes.slice(0, 4).map((s) => (
                <li key={s.id} className="space-y-0.5">
                  <span className="block font-medium text-paper-on-dark">{s.title}</span>
                  <span className="block font-mono text-xs text-muted-on-dark">
                    {s.day_of_week} · {s.start_time}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: LATEST FROM THE BLOG (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <span className="font-mono-meta text-[11px] text-muted-on-dark font-semibold tracking-wider block">
              LATEST FROM THE BLOG
            </span>
            {latestPosts.length > 0 ? (
              <ul className="space-y-2 text-xs sm:text-sm">
                {latestPosts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-paper-on-dark/90 hover:text-paper-on-dark transition-colors line-clamp-1"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
                <li className="pt-1">
                  <Link href="/blog" className="text-accent hover:underline font-medium">
                    Read all articles
                  </Link>
                </li>
              </ul>
            ) : (
              <p className="text-xs text-muted-on-dark">
                Reflections and church news coming soon.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-on-dark">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
            <span>
              © {currentYear} {settings?.church_name || 'Open Heavens Christian Centre'}. All rights reserved.
            </span>
            {typeof totalVisits === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{totalVisits.toLocaleString('en-GB')} visits</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 text-muted-on-dark">
            <Link href="/safeguarding" className="hover:text-paper-on-dark transition-colors">
              Safeguarding
            </Link>
            <span>·</span>
            <Link href="/privacy" className="hover:text-paper-on-dark transition-colors">
              Privacy Policy
            </Link>
            <span>·</span>
            <Link href="/cookies" className="hover:text-paper-on-dark transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
