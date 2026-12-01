import { Metadata } from 'next';
import {
  getSiteSettings,
  getServiceTimes,
  getUpcomingEvents,
  getSermons,
  getLeaders,
  getMinistries,
  getPageContent,
} from '@/lib/data/db';
import { HomeHero } from '@/components/home/HomeHero';
import {
  HomeHistorySection,
  HomeVisionSection,
  HomeMissionSection,
  HomeCoreDetailsSection,
  HomeChurchServiceSection,
  HomeWeeklyActivitiesSection,
  HomeMinistriesSection,
  HomePastorateSection,
  HomeGiveSection,
} from '@/components/home/HomeStructureSections';
import { EventsShowcaseSection } from '@/components/home/EventsShowcaseSection';
import { MediaSermonSection } from '@/components/home/MediaSermonSection';

export const metadata: Metadata = {
  title: 'Open Heavens Christian Centre | Church in Edgware, London',
  description:
    'Find your people. Grow in faith. Live with purpose. Welcome to Open Heavens Christian Centre in Edgware, London. Join us for Sunday worship, vibrant children & youth programs, and community outreach.',
};

export default async function HomePage() {
  const [settings, serviceTimes, upcomingEvents, sermons, leaders, ministries, pastorMessagePage] =
    await Promise.all([
      getSiteSettings(),
      getServiceTimes(),
      getUpcomingEvents(3),
      getSermons(),
      getLeaders(),
      getMinistries(),
      getPageContent('home_pastor_message'),
    ]);

  const latestSermon = sermons && sermons.length > 0 ? sermons[0] : null;
  const seniorLeader = leaders && leaders.length > 0 ? leaders[0] : null;

  return (
    <main id="main-content" className="flex-1 flex flex-col bg-paper">
      {/* a. HERO: 3 static panels (Welcome, Sunday Service, Grow Together) */}
      <HomeHero settings={settings} serviceTimes={serviceTimes} />

      {/* b. CHURCH HISTORY: 3 to 4 sentences + "Read our story" link to /about/history */}
      <HomeHistorySection />

      {/* c. VISION OF THE CHURCH: one sentence + short mission list (6 items) */}
      <HomeVisionSection />
      <HomeMissionSection />

      {/* d. CORE DETAILS: address, phones, email, charity number, directions link */}
      <HomeCoreDetailsSection settings={settings} />

      {/* e. CHURCH SERVICE: Sunday time and place from service_times + "Plan your visit" */}
      <HomeChurchServiceSection serviceTimes={serviceTimes} />

      {/* f. WEEKLY ACTIVITIES: all recurring programmes + conditional Join online */}
      <HomeWeeklyActivitiesSection serviceTimes={serviceTimes} />

      {/* g. MINISTRIES: 6 featured + "View all" */}
      <HomeMinistriesSection ministries={ministries} />

      {/* h. HIS MESSAGE: pastor portrait, short message, name and title (pages key home_pastor_message) */}
      <HomePastorateSection seniorLeader={seniorLeader} pastorMessagePage={pastorMessagePage} />

      {/* i. GIVING: short line, Gift Aid mention, button to /give */}
      <HomeGiveSection />

      {/* j. UPCOMING EVENTS (3) AND LATEST SERMON */}
      <EventsShowcaseSection events={upcomingEvents.slice(0, 3)} />
      <MediaSermonSection latestSermon={latestSermon} />
    </main>
  );
}
