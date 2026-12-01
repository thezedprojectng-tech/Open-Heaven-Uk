import { Metadata } from 'next';
import { PageShell } from '@/components/global/PageShell';
import { getHomeGroups } from '@/lib/data/db';
import { GroupRow } from '@/components/global/GroupRow';
import { EmptyState } from '@/components/global/EmptyState';
import { Users, Shield, Video } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Find a Home Group',
  description:
    'Join a small group in Edgware, Stanmore, Mill Hill, Harrow, or Burnt Oak. Midweek fellowship, Bible study, and prayer.',
};

export default async function HomeGroupsPage() {
  const groups = await getHomeGroups();

  return (
    <PageShell
      title="Find a Home Group"
      description="Home Groups are our church family in miniature. Meeting fortnightly or weekly across North London for scripture study, prayer, and authentic community."
      breadcrumbs={[{ label: 'Home Groups' }]}
    >
      <div className="space-y-10">
        {/* Privacy notice banner */}
        <div className="border border-line rounded-2xl p-5 bg-surface/60 font-body text-xs sm:text-sm text-muted flex items-start sm:items-center gap-3.5">
          <Shield className="h-5 w-5 text-accent shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p>
            <strong className="text-ink">Privacy Note:</strong> For the safety and privacy of our host families, specific
            street addresses are never published online. Once you submit a join request, the leader
            for your chosen area will contact you with exact directions or online video details.
          </p>
        </div>

        {/* Groups Listing with inline join forms */}
        <section className="space-y-5" aria-label="Available Home Groups">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <h2 className="font-display text-2xl font-bold text-ink tracking-tight flex items-center gap-2.5">
              <Users className="h-5 w-5 text-accent" aria-hidden="true" />
              <span>Available Groups in Your Area</span>
            </h2>
            <span className="font-mono-meta text-xs text-muted">
              {groups.length} active {groups.length === 1 ? 'group' : 'groups'}
            </span>
          </div>

          {groups.length > 0 ? (
            <div className="space-y-4">
              {groups.map((group) => (
                <GroupRow key={group.id} group={group} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No home groups currently listed"
              description="New term groups are being formed. Please contact our discipleship team to join an area group."
            />
          )}
        </section>

        {/* Virtual Groups Guidance */}
        <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-ink font-semibold">
            <Video className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold tracking-tight">Virtual &amp; Hybrid Home Groups</h3>
          </div>
          <p className="font-body text-sm text-muted leading-relaxed">
            If you work shifts, travel frequently, or care for loved ones at home, our virtual-first
            and hybrid groups meet weekly online via video conferencing. Meeting details are
            provided directly by group leaders upon registration.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
