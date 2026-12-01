import { Metadata } from 'next';
import { AboutHero } from '@/components/about/AboutHero';
import {
  HomeVisionSection,
  HomeMissionSection,
  HomeValuesSection,
} from '@/components/home/HomeStructureSections';
import { ComeAsYouAreBanner } from '@/components/home/ComeAsYouAreBanner';
import { LeaderCard } from '@/components/global/LeaderCard';
import { getLeaders } from '@/lib/data/db';

export const metadata: Metadata = {
  title: 'About Us | Open Heavens Christian Centre',
  description:
    'Vision, Mission, Core Values, and Leadership at Open Heavens Christian Centre in Edgware, London.',
};

export default async function AboutPage() {
  const leaders = await getLeaders();

  return (
    <main id="main-content" className="flex-1 flex flex-col bg-paper">
      {/* HERO */}
      <AboutHero />

      {/* VISION & MISSION */}
      <div id="vision-mission" className="scroll-mt-24">
        <HomeVisionSection />
        <HomeMissionSection />
      </div>

      {/* CORE VALUES */}
      <div id="core-values" className="scroll-mt-24">
        <HomeValuesSection />
      </div>

      {/* LEADERSHIP */}
      <section
        id="leadership"
        className="w-full py-16 sm:py-24 border-t border-line scroll-mt-24"
        aria-labelledby="leadership-heading"
      >
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              LEADERSHIP
            </span>
            <h2
              id="leadership-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl tracking-tight leading-[1.12]"
            >
              Our Pastoral &amp; Ministry Team
            </h2>
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              Serving the congregation in prayer, teaching, pastoral care, and stewardship.
            </p>
          </div>

          {leaders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {leaders.map((leader) => (
                <LeaderCard key={leader.id} leader={leader} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              Leadership profiles are updated by our church office.
            </p>
          )}
        </div>
      </section>

      {/* COME AS YOU ARE BANNER */}
      <ComeAsYouAreBanner />
    </main>
  );
}
