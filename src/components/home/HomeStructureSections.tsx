import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Video } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { Leader, ServiceTime } from '@/types';
import {
  CHURCH_VISION,
  CHURCH_MISSION_ITEMS,
  CHURCH_CORE_VALUES,
} from '@/lib/data/church-content';

/* 2. ABOUT US — Pastor & spouse photo beside welcome paragraph + "Read more" */
export function HomeAboutSection({ seniorLeader }: { seniorLeader?: Leader | null }) {
  const photoUrl = seniorLeader?.photo_url || '/church-pew.jpg';
  const photoAlt =
    seniorLeader?.photo_alt ||
    'Pastoral couple at Open Heavens Christian Centre, Edgware';

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="home-about-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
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
      </div>
    </section>
  );
}

/* 3. VISION — One sentence */
export function HomeVisionSection() {
  return (
    <section className="w-full py-16 sm:py-20 border-t border-line bg-surface/50" aria-labelledby="home-vision-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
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
      </div>
    </section>
  );
}

/* 4. MISSION — "We are committed to" with six items, each a title and one line */
export function HomeMissionSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="home-mission-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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
            <article
              key={item.title}
              className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-7 space-y-3"
            >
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
          ))}
        </div>
      </div>
    </section>
  );
}

/* 5. CORE VALUES — Seven numbered values, each with a short line and a correct Bible reference */
export function HomeValuesSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line bg-surface/40" aria-labelledby="home-values-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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
          {CHURCH_CORE_VALUES.map((val) => (
            <article
              key={val.number}
              className="rounded-2xl border border-line bg-paper p-6 sm:p-7 flex flex-col justify-between gap-4"
            >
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
          ))}
        </div>
      </div>
    </section>
  );
}

/* 6. WORD FROM THE PASTORATE — Portrait, message, name and title */
export function HomePastorateSection({ seniorLeader }: { seniorLeader?: Leader | null }) {
  const pastorName = seniorLeader?.name || 'Pastorate Team (TODO: Confirm Name)';
  const pastorRole = seniorLeader?.role || 'Senior Pastor, Open Heavens Christian Centre';
  const portraitUrl = seniorLeader?.photo_url || '/placeholder-leader.svg';
  const portraitAlt = seniorLeader?.photo_alt || `Portrait of ${pastorName}`;

  return (
    <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="home-pastorate-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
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
                WORD FROM THE PASTORATE
              </span>
              <h2
                id="home-pastorate-heading"
                className="font-display font-bold text-ink text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-[1.15]"
              >
                Grace and peace to you in the name of our Lord Jesus Christ.
                <span className="block w-12 h-[3px] rounded-full bg-[var(--red)] mt-3" aria-hidden="true" />
              </h2>
            </div>

            <div className="space-y-4 font-body text-sm sm:text-base text-muted leading-relaxed">
              <p>
                Whether you are visiting Edgware for a weekend, settling into North London with your family, or searching for answers about faith, we are delighted that you have found us. Our desire is simple: to love God faithfully, to honour His Word, and to walk together as a caring church family.
              </p>
              <p>
                Every Sunday we gather to worship, open the Scriptures, and pray for one another. Throughout the week, we continue that fellowship in Home Groups and in practical service across our community. We would be honoured to welcome you in person very soon.
              </p>
            </div>

            <div className="pt-2 border-t border-line">
              <p className="font-display font-bold text-lg text-ink">{pastorName}</p>
              <p className="font-mono text-xs text-muted">{pastorRole}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 7. WEEKLY ACTIVITIES — List of programmes with name, time, day, venue.
   Online sessions show a "Join online" button only when an admin has set a link.
   Never display Zoom IDs or passcodes. */
export function HomeWeeklyActivitiesSection({ serviceTimes }: { serviceTimes: ServiceTime[] }) {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line bg-surface/30" aria-labelledby="home-weekly-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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
      </div>
    </section>
  );
}

/* 8c. GIVE SECTION — Using existing card/button styles */
export function HomeGiveSection() {
  return (
    <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="home-give-heading">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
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
      </div>
    </section>
  );
}
