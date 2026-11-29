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
    'Our Story, Vision, Mission, Core Values, and Leadership at Open Heavens Christian Centre in Edgware, London.',
};

export default async function AboutPage() {
  const leaders = await getLeaders();

  return (
    <main id="main-content" className="flex-1 flex flex-col bg-paper">
      {/* HERO */}
      <AboutHero />

      {/* OUR STORY */}
      <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="our-story-heading">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-2">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              OUR STORY
            </span>
            <h2
              id="our-story-heading"
              className="font-display font-bold text-ink text-3xl sm:text-4xl tracking-tight leading-[1.12]"
            >
              Rooted in Edgware, serving North London.
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4 font-body text-base text-muted leading-relaxed">
            <p>
              Open Heavens Christian Centre is a Bible-believing church and registered UK charity (No. 1138247) serving Edgware and the surrounding boroughs of Barnet and Harrow.
            </p>
            <p>
              {/* TODO: Church leadership to confirm exact founding year and local milestones */}
              From our earliest gatherings, our heart has been simple: to create a Christ-centred church home where people from every background can hear the gospel clearly, grow in Scripture, and care practically for their neighbours.
            </p>
            <p>
              Each Sunday we meet for reverent worship, biblical preaching, and Young Saints children’s ministry, while our midweek Home Groups and outreach teams carry that fellowship into daily life across North London.
            </p>
          </div>
        </div>
      </section>

      {/* VISION */}
      <HomeVisionSection />

      {/* MISSION */}
      <HomeMissionSection />

      {/* CORE VALUES */}
      <HomeValuesSection />

      {/* LEADERSHIP */}
      <section className="w-full py-16 sm:py-24 border-t border-line" aria-labelledby="leadership-heading">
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
