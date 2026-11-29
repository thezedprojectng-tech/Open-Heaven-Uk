'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ServiceTime, SiteSettings } from '@/types';
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  MapPin,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  serviceTimes?: ServiceTime[];
  settings?: SiteSettings | null;
}

const ABOUT_DROPDOWN_ITEMS = [
  { href: '/about', label: 'About Us' },
  { href: '/im-new', label: "Join Us / I'm New" },
  { href: '/discipleship', label: 'Discipleship' },
  { href: '/evangelism', label: 'Evangelism' },
  { href: '/missions', label: 'Missions' },
  { href: '/prayer-ministry', label: 'Prayer Ministry' },
];

const NAV_LINKS_AFTER_ABOUT = [
  { href: '/ministries', label: 'Ministries' },
  { href: '/events', label: 'Events' },
  { href: '/watch', label: 'Watch' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export function Header({ settings }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const aboutMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setAboutOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAboutOpen(false);
        setMobileMenuOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (aboutMenuRef.current && !aboutMenuRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const addressText = settings
    ? [settings.address_line1, settings.city, settings.postcode].filter(Boolean).join(', ')
    : 'Unit 1, The Exchange, 150-152 High Street, Edgware, HA8 7EL';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const email = settings?.contact_email || 'info@openheavens.org.uk';
  const phone = settings?.primary_phone || '+44 (0)20 8952 1234';
  const phoneHref = `tel:${phone.replace(/[^+\d]/g, '')}`;

  const isAboutActive =
    pathname.startsWith('/about') ||
    pathname.startsWith('/im-new') ||
    pathname.startsWith('/discipleship') ||
    pathname.startsWith('/evangelism') ||
    pathname.startsWith('/missions') ||
    pathname.startsWith('/prayer-ministry');

  return (
    <header className="sticky top-0 z-50 w-full pt-2 sm:pt-3 pb-2 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-8xl mx-auto pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full bg-paper/95 backdrop-blur-md rounded-2xl border border-line shadow-md px-4 sm:px-6"
        >
          {/* Top Contact Strip */}
          <div className="hidden md:flex items-center justify-between gap-4 py-1.5 border-b border-line text-xs text-muted">
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors truncate"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span className="truncate">{addressText}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors shrink-0"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{email}</span>
              </a>
              <a
                href={phoneHref}
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors shrink-0"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{phone}</span>
              </a>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={settings?.social_facebook || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Heavens Facebook"
                className="text-muted hover:text-ink transition-colors"
              >
                <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={settings?.social_instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Heavens Instagram"
                className="text-muted hover:text-ink transition-colors"
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={settings?.social_youtube || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Heavens YouTube"
                className="text-muted hover:text-ink transition-colors"
              >
                <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Main Navigation Row */}
          <div className="py-2.5 sm:py-3 flex items-center justify-between gap-4">
            {/* Left: Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg py-1 px-1 transition-transform hover:scale-[1.02] shrink-0"
              aria-label="Open Heavens Christian Centre – Home"
            >
              <Image
                src="/the-redeemed-christian-church-of-god.webp"
                alt="Open Heavens Christian Centre"
                width={40}
                height={40}
                className="shrink-0 rounded-sm object-contain"
                priority
              />
              <span className="font-serif-display text-base sm:text-lg font-semibold text-ink tracking-tight sm:block">
                Open Heavens Uk
              </span>
            </Link>

            {/* Center: Nav links */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
              <Link
                href="/"
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                  pathname === '/'
                    ? 'bg-accent text-on-accent shadow-xs'
                    : 'text-muted hover:text-ink hover:bg-surface/80'
                }`}
              >
                Home
              </Link>

              {/* About Dropdown */}
              <div
                ref={aboutMenuRef}
                className="relative"
                onMouseEnter={() => setAboutOpen(true)}
                onMouseLeave={() => setAboutOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setAboutOpen((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setAboutOpen(true);
                    }
                  }}
                  aria-expanded={aboutOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isAboutActive
                      ? 'bg-accent text-on-accent shadow-xs'
                      : 'text-muted hover:text-ink hover:bg-surface/80'
                  }`}
                >
                  <span>About</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      aboutOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {aboutOpen && (
                  <div
                    role="menu"
                    aria-label="About submenu"
                    className="absolute left-0 top-full pt-2 w-56 z-50"
                  >
                    <div className="bg-paper rounded-xl border border-line shadow-lg p-1.5 flex flex-col gap-0.5">
                      {ABOUT_DROPDOWN_ITEMS.map((item) => {
                        const itemActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setAboutOpen(false)}
                            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                              itemActive
                                ? 'bg-accent text-on-accent'
                                : 'text-ink hover:bg-surface'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {NAV_LINKS_AFTER_ABOUT.map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-accent text-on-accent shadow-xs'
                        : 'text-muted hover:text-ink hover:bg-surface/80'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Give CTA Button */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/give"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg bg-accent text-on-accent text-xs sm:text-sm font-medium hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all shadow-xs"
              >
                <span>Give</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              {/* Mobile hamburger button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 lg:hidden text-ink rounded-lg hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Mobile Animated Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden mt-2 bg-paper rounded-2xl border border-line shadow-lg p-5 pointer-events-auto max-h-[80vh] overflow-y-auto"
            >
              <nav className="flex flex-col space-y-1.5" aria-label="Mobile Navigation">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === '/' ? 'bg-accent text-on-accent font-semibold' : 'text-ink hover:bg-surface'
                  }`}
                >
                  Home
                </Link>

                {/* Mobile About Accordion */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileAboutOpen((prev) => !prev)}
                    aria-expanded={mobileAboutOpen}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isAboutActive ? 'bg-accent text-on-accent font-semibold' : 'text-ink hover:bg-surface'
                    }`}
                  >
                    <span>About</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${mobileAboutOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {mobileAboutOpen && (
                    <div className="mt-1 pl-4 flex flex-col space-y-1 border-l border-line ml-3">
                      {ABOUT_DROPDOWN_ITEMS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            pathname === item.href
                              ? 'text-accent font-semibold'
                              : 'text-muted hover:text-ink hover:bg-surface'
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {NAV_LINKS_AFTER_ABOUT.map((link) => {
                  const isActive = pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-accent text-on-accent font-semibold'
                          : 'text-ink hover:bg-surface'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                {/* Mobile contact strip */}
                <div className="pt-3 mt-2 border-t border-line space-y-2 text-xs text-muted">
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-ink">
                    <MapPin className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span>{addressText}</span>
                  </a>
                  <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-ink">
                    <Mail className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span>{email}</span>
                  </a>
                  <a href={phoneHref} className="flex items-center gap-2 hover:text-ink">
                    <Phone className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                </div>

                <div className="pt-3 border-t border-line flex flex-col gap-2">
                  <Link
                    href="/give"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg bg-accent text-on-accent font-medium text-sm flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>Give</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
