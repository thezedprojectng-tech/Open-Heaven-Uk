import React from 'react';
import { Header } from '@/components/global/Header';
import { Footer } from '@/components/global/Footer';
import { CookieBanner } from '@/components/global/CookieBanner';
import { SmoothScrollProvider } from '@/components/global/SmoothScrollProvider';
import { VisitCounterTracker } from '@/components/global/VisitCounterTracker';
import { ScrollToTopButton } from '@/components/global/ScrollToTopButton';
import { getSiteSettings, getServiceTimes, getMinistries, getBlogPosts, getTotalVisits } from '@/lib/data/db';
import { mockSiteSettings } from '@/lib/data/mock-data';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [fetchedSettings, serviceTimes, ministries, blogPosts, totalVisits] = await Promise.all([
    getSiteSettings(),
    getServiceTimes(),
    getMinistries(),
    getBlogPosts(5),
    getTotalVisits(),
  ]);

  const settings = fetchedSettings || mockSiteSettings;

  // Structured Data (JSON-LD) for Church / LocalBusiness
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: settings.church_name,
    description: 'A vibrant Bible-believing church and registered charity in Edgware, London.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address_line1,
      addressLocality: settings.city,
      postalCode: settings.postcode,
      addressCountry: 'GB',
    },
    telephone: settings.primary_phone,
    email: settings.contact_email,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://openheavens.org.uk',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SmoothScrollProvider>
        <VisitCounterTracker />
        <Header serviceTimes={serviceTimes} settings={settings} />
        <div className="flex-1 flex flex-col overflow-x-clip">{children}</div>
        <Footer
          settings={settings}
          serviceTimes={serviceTimes}
          ministries={ministries}
          blogPosts={blogPosts}
          totalVisits={totalVisits}
        />
        <CookieBanner />
        <ScrollToTopButton />
      </SmoothScrollProvider>
    </>
  );
}
