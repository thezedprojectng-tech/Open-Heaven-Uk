import { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/global/PageShell';
import { getPageContent } from '@/lib/data/db';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Our History | Open Heavens Christian Centre',
  description:
    'The story and milestones of Open Heavens Christian Centre in Edgware, North London.',
};

export default async function AboutHistoryPage() {
  const page = await getPageContent('about-history');
  const hasRichHtml = Boolean(page?.content && /<[a-z][\s\S]*>/i.test(page.content));

  return (
    <PageShell
      title={page?.title || 'Our History'}
      description="Tracing God’s faithfulness across our journey in Edgware and North London."
      breadcrumbs={[
        { label: 'About', href: '/about' },
        { label: 'Our History' },
      ]}
    >
      {hasRichHtml ? (
        <article
          className="border border-line rounded-2xl p-6 sm:p-10 bg-paper prose prose-sm sm:prose-base max-w-4xl text-muted leading-relaxed"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page!.content) }}
        />
      ) : (
        <div className="space-y-10 max-w-4xl">
          {/* How we began */}
          <section className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-8 space-y-3">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              01 — HOW WE BEGAN
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
              A small gathering rooted in prayer
            </h2>
            {/* TODO: Church leadership to confirm exact founding year, location, and founding families */}
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              TODO: Confirm exact founding year and early venue details. Open Heavens Christian Centre began with a small group of believers gathering in North London to pray, study the Scriptures, and seek God’s purpose for the local community in Edgware.
            </p>
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              From those early meetings, our conviction has been straightforward: to honour Jesus Christ, preach the whole counsel of God, and build a welcoming church family for people from every walk of life.
            </p>
          </section>

          {/* Key milestones */}
          <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8 space-y-4">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              02 — KEY MILESTONES
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
              Steps of growth along the way
            </h2>
            {/* TODO: Church leadership to confirm specific milestone dates */}
            <ul className="space-y-4 font-body text-sm sm:text-base text-muted leading-relaxed">
              <li className="border-l-2 border-accent pl-4">
                <strong className="text-ink block">TODO (Year): Establishment in Edgware</strong>
                Launch of regular Sunday worship services and dedicated Young Saints classes for children and young people.
              </li>
              <li className="border-l-2 border-accent pl-4">
                <strong className="text-ink block">TODO (Year): UK Charity Registration (No. 1138247)</strong>
                Formal recognition as a registered UK charity supporting local worship, pastoral care, and community outreach.
              </li>
              <li className="border-l-2 border-accent pl-4">
                <strong className="text-ink block">TODO (Year): Midweek Home Groups &amp; Outreach</strong>
                Expansion of neighbourhood fellowship groups across Edgware, Stanmore, Mill Hill, Harrow, and Burnt Oak alongside compassionate outreach programmes.
              </li>
            </ul>
          </section>

          {/* Where we are today */}
          <section className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-8 space-y-4">
            <span className="font-mono-meta text-xs text-accent font-semibold block">
              03 — WHERE WE ARE TODAY
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
              Serving Edgware and North London
            </h2>
            <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
              Today, Open Heavens Christian Centre gathers every week in Edgware for worship, biblical teaching, and prayer. Through our ministries, Home Groups, and local partnerships, we continue to walk humbly with God and serve our neighbours with practical love.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors group"
              >
                <span>Vision, Mission &amp; Leadership</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                href="/im-new"
                className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                <span>Plan your visit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      )}
    </PageShell>
  );
}
