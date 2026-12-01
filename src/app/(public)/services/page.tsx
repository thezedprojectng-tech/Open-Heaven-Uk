import { Metadata } from 'next';
import { PageShell } from '@/components/global/PageShell';
import {
  HomeChurchServiceSection,
  HomeWeeklyActivitiesSection,
  HomeCoreDetailsSection,
} from '@/components/home/HomeStructureSections';
import { getServiceTimes, getSiteSettings } from '@/lib/data/db';

export const metadata: Metadata = {
  title: 'Services & Weekly Activities | Open Heavens Christian Centre',
  description:
    'Sunday worship service times, midweek Bible study, prayer meetings, and venue details for Open Heavens Christian Centre in Edgware.',
};

export default async function ServicesPage() {
  const [serviceTimes, settings] = await Promise.all([
    getServiceTimes(),
    getSiteSettings(),
  ]);

  return (
    <PageShell
      title="Services & Weekly Activities"
      description="Gather with us on Sundays in Edgware and throughout the week in prayer, Bible study, and fellowship."
      breadcrumbs={[{ label: 'Services' }]}
    >
      <div className="-mx-4 sm:-mx-6 lg:-mx-8">
        <HomeChurchServiceSection serviceTimes={serviceTimes} />
        <HomeWeeklyActivitiesSection serviceTimes={serviceTimes} />
        <HomeCoreDetailsSection settings={settings} />
      </div>
    </PageShell>
  );
}
