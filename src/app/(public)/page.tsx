import { Metadata } from 'next';
import {
  getSiteSettings,
  getServiceTimes,
  getUpcomingEvents,
  getSermons,
  getLeaders,
} from '@/lib/data/db';
import { HomeHero } from '@/components/home/HomeHero';
import {
  HomeAboutSection,
  HomeVisionSection,
  HomeMissionSection,
  HomeValuesSection,
  HomePastorateSection,
  HomeWeeklyActivitiesSection,
  HomeGiveSection,
} from '@/components/home/HomeStructureSections';
import { EventsShowcaseSection } from '@/components/home/EventsShowcaseSection';
import { MediaSermonSection } from '@/components/home/MediaSermonSection';
import { ScriptureQuoteBanner } from '@/components/home/ScriptureQuoteBanner';

export const metadata: Metadata = {
  title: 'Open Heavens Christian Centre | Church in Edgware, London',
  description:
    'Find your people. Grow in faith. Live with purpose. Welcome to Open Heavens Christian Centre in Edgware, London. Join us for Sunday worship, vibrant children & youth programs, and community outreach.',
};

export default async function HomePage() {
  const [settings, serviceTimes, upcomingEvents, sermons, leaders] =
    await Promise.all([
      getSiteSettings(),
      getServiceTimes(),
      getUpcomingEvents(3),
      getSermons(),
      getLeaders(),
    ]);

  const latestSermon = sermons && sermons.length > 0 ? sermons[0] : null;
  const seniorLeader = leaders && leaders.length > 0 ? leaders[0] : null;

  return (
    <main id="main-content" className="flex-1 flex flex-col bg-paper">
      {/* 1. HERO: Three static panels (Welcome, Sunday Worship, Grow Together) */}
      <HomeHero settings={settings} serviceTimes={serviceTimes} />

      {/* 2. ABOUT US: Pastor & spouse photo beside welcome paragraph + Read more */}
      <HomeAboutSection seniorLeader={seniorLeader} />

      {/* 3. VISION: One sentence */}
      <HomeVisionSection />

      {/* 4. MISSION: "We are committed to" with six items */}
      <HomeMissionSection />

      {/* 5. CORE VALUES: Seven numbered values with Bible references */}
      <HomeValuesSection />

      {/* 6. WORD FROM THE PASTORATE: Portrait, message, name & title */}
      <HomePastorateSection seniorLeader={seniorLeader} />

      {/* 7. WEEKLY ACTIVITIES: Programmes with day, time, venue + conditional Join online */}
      <HomeWeeklyActivitiesSection serviceTimes={serviceTimes} />

      {/* 8. UPCOMING EVENTS (next 3), LATEST SERMON, AND GIVE SECTION */}
      <EventsShowcaseSection events={upcomingEvents.slice(0, 3)} />
      <MediaSermonSection latestSermon={latestSermon} />
      <HomeGiveSection />

      {/* 9. ONE SCRIPTURE LINE TO CLOSE */}
      <ScriptureQuoteBanner />
    </main>
  );
}
