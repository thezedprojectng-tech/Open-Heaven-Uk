import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Video, Phone, Mail, ShieldCheck, ExternalLink } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { MinistryCard } from '@/components/global/MinistryCard';
import { Leader, ManagedPage, Ministry, ServiceTime, SiteSettings } from '@/types';
import { sanitizeRichHtml } from '@/lib/sanitize';
import {
  CHURCH_VISION,
  CHURCH_MISSION_ITEMS,
  CHURCH_CORE_VALUES,
} from '@/lib/data/church-content';

/* 2b. CHURCH HISTORY — 3 to 4 sentences + "Read our story" link to /about/history */
export function HomeHistorySection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-history-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-2">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              CHURCH HISTORY
            </span>
            <h2
              id="home-history-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
            >
              Our journey in Edgware
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-5 font-body text-base sm:text-lg text-muted leading-relaxed">
            {/* TODO: Church leadership to confirm exact founding year and local milestones */}
            <p>
              Open Heavens Christian Centre is a Bible-believing church and registered UK charity (No. 1138247) serving Edgware and the surrounding boroughs of Barnet and Harrow. Since our earliest gatherings in North London, our calling has remained simple: to worship God in spirit and truth, preach the gospel faithfully, and care practically for our neighbours.
            </p>
            <p className="text-sm sm:text-base text-muted">
              From small beginnings of prayer and fellowship, the church has grown into a welcoming multi-generational family with Sunday services, midweek Home Groups, and community outreach across Edgware.
            </p>
            <div className="pt-1">
              <Link
                href="/about/history"
                className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-ink hover:text-accent transition-colors group"
              >
                <span>Read our story</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 2. ABOUT US — Pastor & spouse photo beside welcome paragraph + "Read more" */
export function HomeAboutSection({ seniorLeader }: { seniorLeader?: Leader | null }) {
  const photoUrl = seniorLeader?.photo_url || '/church-pew.jpg';
  const photoAlt =
    seniorLeader?.photo_alt ||
    'Pastoral couple at Open Heavens Christian Centre, Edgware';

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-about-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left: Pastor & Spouse Photo (TODO: confirm final pastoral couple photograph in Admin -> Leaders) */}
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/12] rounded-2xl overflow-hidden border border-line shadow-xs bg-surface">
              <SafeImage
                src={photoUrl}
                alt={photoAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 700px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right: Short welcome paragraph + Read more link */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="font-mono-meta text-xs text-accent font-semibold block">
                ABOUT US
              </span>
              <h2
                id="home-about-heading"
                className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
              >
                A welcoming church family in the heart of Edgware.
                <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
              </h2>
            </div>

            <div className="space-y-4 text-base sm:text-lg text-muted font-body leading-relaxed">
              <p>
                Open Heavens Christian Centre is a Bible-believing church gathering in Edgware, North London. We are ordinary people learning to follow Jesus together, care for one another, and serve our local neighbourhood with grace.
              </p>
              <p className="text-sm sm:text-base text-muted">
                Whether you have walked with Christ for many years or are simply curious to ask questions, you are warmly welcome among us.
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-ink hover:text-accent transition-colors group"
              >
                <span>Read more</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 3. VISION — One sentence */
export function HomeVisionSection() {
  return (
    <section className="w-full py-16 sm:py-20 border-t border-line bg-surface/50 overflow-x-clip" aria-labelledby="home-vision-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <span className="font-mono-meta text-xs text-accent font-semibold block">
          OUR VISION
        </span>
        <h2
          id="home-vision-heading"
          className="font-display font-bold text-ink text-2xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.15] max-w-5xl"
        >
          {CHURCH_VISION}
          <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
        </h2>
      </ScrollReveal>
    </section>
  );
}

/* 4. MISSION — "We are committed to" with six items, each a title and one line */
export function HomeMissionSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-mission-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-3xl">
          <span className="font-mono-meta text-xs text-accent font-semibold block">
            OUR MISSION
          </span>
          <h2
            id="home-mission-heading"
            className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
          >
            We are committed to
            <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CHURCH_MISSION_ITEMS.map((item, index) => (
            <ScrollReveal key={item.title} delay={index * 0.05} y={14}>
              <article className="h-full rounded-2xl border border-line bg-surface/60 p-6 sm:p-7 space-y-3">
                <span className="font-mono-meta text-xs text-accent font-semibold block">
                  0{index + 1}
                </span>
                <h3 className="font-display font-bold text-xl text-ink tracking-tight">
                  {item.title}
                </h3>
                <p className="font-body text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 5. CORE VALUES — Seven numbered values, each with a short line and a correct Bible reference */
export function HomeValuesSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line bg-surface/40 overflow-x-clip" aria-labelledby="home-values-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-3xl">
          <span className="font-mono-meta text-xs text-accent font-semibold block">
            CORE VALUES
          </span>
          <h2
            id="home-values-heading"
            className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
          >
            Seven principles that shape our life together
            <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CHURCH_CORE_VALUES.map((val, index) => (
            <ScrollReveal key={val.number} delay={index * 0.05} y={14}>
              <article className="h-full rounded-2xl border border-line bg-paper p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-xs text-accent font-semibold">
                      {val.number}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {val.reference}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-ink tracking-tight">
                    {val.title}
                  </h3>
                  <p className="font-body text-sm text-muted leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 2d. CORE DETAILS — Address, phones, email, charity number, directions link */
export function HomeCoreDetailsSection({ settings }: { settings: SiteSettings | null }) {
  const addressParts = [
    settings?.address_line1 || 'Unit 1, The Exchange, 150-152 High Street',
    settings?.address_line2,
    settings?.city || 'Edgware',
    settings?.postcode || 'HA8 7EL',
  ].filter(Boolean);
  const fullAddress = addressParts.join(', ');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  const primaryPhone = settings?.primary_phone || '+44 (0)20 8952 1234';
  const secondaryPhone = settings?.secondary_phone;
  const email = settings?.contact_email || 'info@openheavens.org.uk';
  const charityNumber = settings?.charity_number || '1138247';

  return (
    <section className="w-full py-16 sm:py-20 border-t border-line bg-surface/40 overflow-x-clip" aria-labelledby="home-core-details-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              CORE DETAILS
            </span>
            <h2
              id="home-core-details-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl tracking-tight leading-[1.12]"
            >
              Find us &amp; get in touch
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink hover:text-accent transition-colors group"
          >
            <span>Get directions</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-2xl border border-line bg-paper p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono-meta text-accent font-semibold">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ADDRESS</span>
            </div>
            <p className="font-body text-sm text-ink leading-relaxed">{fullAddress}</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline pt-1"
            >
              <span>Open in Google Maps</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono-meta text-accent font-semibold">
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>TELEPHONE</span>
            </div>
            <div className="space-y-1 font-body text-sm">
              <a
                href={`tel:${primaryPhone.replace(/[^+\d]/g, '')}`}
                className="block text-ink hover:text-accent transition-colors"
              >
                {primaryPhone}
              </a>
              {secondaryPhone && (
                <a
                  href={`tel:${secondaryPhone.replace(/[^+\d]/g, '')}`}
                  className="block text-muted hover:text-accent transition-colors"
                >
                  {secondaryPhone}
                </a>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono-meta text-accent font-semibold">
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>EMAIL</span>
            </div>
            <a
              href={`mailto:${email}`}
              className="block font-body text-sm text-ink hover:text-accent transition-colors break-all"
            >
              {email}
            </a>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono-meta text-accent font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>CHARITY REGISTRATION</span>
            </div>
            <p className="font-body text-sm text-ink">
              Registered UK Charity No. {charityNumber}
            </p>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 2e. CHURCH SERVICE — Sunday time and place from service_times + "Plan your visit" */
export function HomeChurchServiceSection({ serviceTimes }: { serviceTimes: ServiceTime[] }) {
  const sundayService =
    serviceTimes.find((s) => s.day_of_week.toLowerCase() === 'sunday') || serviceTimes[0];

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-service-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-line bg-surface/70 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              CHURCH SERVICE
            </span>
            <h2
              id="home-service-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl tracking-tight leading-[1.12]"
            >
              {sundayService ? sundayService.title : 'Sunday Celebration Service'}
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
            {sundayService && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink font-medium pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                  <span>
                    {sundayService.day_of_week} · {sundayService.start_time} – {sundayService.end_time}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                  <span>{sundayService.venue}</span>
                </span>
              </div>
            )}
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              {sundayService?.description ||
                'Join us this Sunday for vibrant worship, clear teaching from Scripture, prayer, and Young Saints classes for children and young people.'}
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/im-new"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-accent text-on-accent font-medium text-sm hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs"
            >
              <span>Plan your visit</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 2g. VARIOUS MINISTRIES — 6 featured ministries + "View all" */
export function HomeMinistriesSection({ ministries }: { ministries: Ministry[] }) {
  const featured = ministries.slice(0, 6);

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-ministries-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div className="space-y-2">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              VARIOUS MINISTRIES
            </span>
            <h2
              id="home-ministries-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
            >
              Find a ministry to grow and serve
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
          </div>
          <Link
            href="/ministries"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink hover:text-accent transition-colors group"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((ministry, index) => (
              <ScrollReveal key={ministry.id} delay={index * 0.05} y={14}>
                <MinistryCard ministry={ministry} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Ministry information is being updated.</p>
        )}
      </ScrollReveal>
    </section>
  );
}

/* 6. WORD FROM THE PASTORATE / HIS MESSAGE — Portrait, message, name and title (pages key home_pastor_message) */
export function HomePastorateSection({
  seniorLeader,
  pastorMessagePage,
}: {
  seniorLeader?: Leader | null;
  pastorMessagePage?: ManagedPage | null;
}) {
  const pastorName = seniorLeader?.name || 'Pastorate Team (TODO: Confirm Name)';
  const pastorRole = seniorLeader?.role || 'Senior Pastor, Open Heavens Christian Centre';
  const portraitUrl = seniorLeader?.photo_url || '/placeholder-leader.svg';
  const portraitAlt = seniorLeader?.photo_alt || `Portrait of ${pastorName}`;
  const hasRichHtml = Boolean(
    pastorMessagePage?.content && /<[a-z][\s\S]*>/i.test(pastorMessagePage.content)
  );

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-pastorate-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/5] w-full max-w-sm mx-auto rounded-2xl overflow-hidden border border-line bg-paper">
              <SafeImage
                src={portraitUrl}
                alt={portraitAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 400px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <span className="font-mono-meta text-xs text-accent font-semibold block">
                HIS MESSAGE
              </span>
              <h2
                id="home-pastorate-heading"
                className="font-display font-bold text-ink text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-[1.15]"
              >
                {pastorMessagePage?.title || 'Grace and peace to you in the name of our Lord Jesus Christ.'}
                <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
              </h2>
            </div>

            {hasRichHtml ? (
              <div
                className="space-y-4 font-body text-sm sm:text-base text-muted leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(pastorMessagePage!.content) }}
              />
            ) : pastorMessagePage?.content ? (
              <div className="space-y-4 font-body text-sm sm:text-base text-muted leading-relaxed whitespace-pre-line">
                {pastorMessagePage.content}
              </div>
            ) : (
              <div className="space-y-4 font-body text-sm sm:text-base text-muted leading-relaxed">
                <p>
                  Whether you are visiting Edgware for a weekend, settling into North London with your family, or searching for answers about faith, we are delighted that you have found us. Our desire is simple: to love God faithfully, to honour His Word, and to walk together as a caring church family.
                </p>
                <p>
                  Every Sunday we gather to worship, open the Scriptures, and pray for one another. Throughout the week, we continue that fellowship in Home Groups and in practical service across our community. We would be honoured to welcome you in person very soon.
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-line">
              <p className="font-display font-bold text-lg text-ink">{pastorName}</p>
              <p className="font-mono text-xs text-muted">{pastorRole}</p>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 7. WEEKLY ACTIVITIES — List of programmes with name, time, day, venue.
   Online sessions show a "Join online" button only when an admin has set a link.
   Never display Zoom IDs or passcodes. */
export function HomeWeeklyActivitiesSection({ serviceTimes }: { serviceTimes: ServiceTime[] }) {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line bg-surface/30 overflow-x-clip" aria-labelledby="home-weekly-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div className="space-y-2">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              WEEKLY ACTIVITIES
            </span>
            <h2
              id="home-weekly-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12]"
            >
              Gather with us each week
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
          </div>
          <Link
            href="/im-new"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink hover:text-accent transition-colors group"
          >
            <span>Plan your visit</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {serviceTimes.map((item) => {
            const hasOnlineLink = Boolean(item.online_link && item.online_link.trim().length > 0);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-line bg-paper p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-accent font-semibold">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {item.day_of_week} · {item.start_time} – {item.end_time}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-ink tracking-tight">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="font-body text-sm text-muted leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item.venue}</span>
                  </div>

                  {item.is_online && hasOnlineLink && (
                    <a
                      href={item.online_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-on-accent text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors"
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Join online</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 8c. GIVE SECTION — Using existing card/button styles */
export function HomeGiveSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line overflow-x-clip" aria-labelledby="home-give-heading">
      <ScrollReveal className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-line bg-surface/80 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              STEWARDSHIP &amp; GENEROSITY
            </span>
            <h2
              id="home-give-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl tracking-tight leading-[1.12]"
            >
              Partner with us in worship and local mission
              <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
            </h2>
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              Every tithe and offering supports local ministry in Edgware, pastoral care, Young Saints, and compassionate outreach. UK taxpayers can also add 25% at no extra cost through Gift Aid.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/give"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-accent text-on-accent font-medium text-sm hover:bg-[var(--accent-hover)] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs"
            >
              <span>Give Online</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
