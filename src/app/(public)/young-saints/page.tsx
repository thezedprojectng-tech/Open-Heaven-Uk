import { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/global/PageShell';
import { getSiteSettings, getYoungSaintsClasses } from '@/lib/data/db';
import { YoungSaintsForm } from '@/components/forms/YoungSaintsForm';
import { EmptyState } from '@/components/global/EmptyState';
import { Shield, Clock, MapPin, CheckCircle, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Young Saints Children & Youth',
  description:
    'Dedicated children and youth classes at Open Heavens Christian Centre in Edgware. Enhanced DBS verification, safeguarding policies, and inspiring age-appropriate teaching.',
};

export default async function YoungSaintsPage() {
  const [settings, classes] = await Promise.all([getSiteSettings(), getYoungSaintsClasses()]);

  const dslName = settings?.safeguarding_lead_name || 'Sarah Jenkins';
  const dslEmail = settings?.safeguarding_lead_email || 'safeguarding@openheavens.org.uk';

  return (
    <PageShell
      title="Young Saints Children &amp; Youth"
      description="Investing in the next generation from crèche to teens. Every Sunday during the main service in a safe, fun, and Christ-centred environment."
      breadcrumbs={[{ label: 'Young Saints' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left column: Classes & Safeguarding */}
        <div className="lg:col-span-7 space-y-8">
          {/* Safeguarding Lead highlighted block */}
          <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-4 shadow-xs">
            <div className="flex items-center gap-2.5 text-ink font-bold text-lg">
              <Shield className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold tracking-tight">Our Safeguarding Commitment</h2>
            </div>
            <p className="font-body text-sm text-muted leading-relaxed">
              The safety, physical protection, and emotional well-being of every child is our
              highest priority. Every Young Saints teacher and helper undergoes enhanced DBS
              checks, personal reference validation, and ongoing safeguarding training.
            </p>

            <div className="p-4 rounded-xl border border-line bg-paper text-xs text-muted font-body space-y-1.5">
              <p>
                <strong className="text-ink">Designated Safeguarding Lead:</strong> {dslName}
              </p>
              <p>
                <strong className="text-ink">Safeguarding Contact:</strong>{' '}
                <a href={`mailto:${dslEmail}`} className="text-accent underline">
                  {dslEmail}
                </a>
              </p>
              <p className="pt-1">
                <Link
                  href="/safeguarding"
                  className="inline-flex items-center gap-1 font-semibold text-ink hover:text-accent transition-colors underline"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Read Full Church Safeguarding Policy →
                </Link>
              </p>
            </div>
          </section>

          {/* Classes Breakdown */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink tracking-tight">Sunday Classes &amp; Age Brackets</h2>
            {classes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {classes.map((c) => (
                  <div key={c.id} className="border border-line rounded-2xl p-5 bg-surface/60 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-ink">{c.name}</h3>
                      <span className="font-mono-meta text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-paper border border-line text-accent">
                        {c.age_range}
                      </span>
                    </div>
                    <p className="font-body text-xs text-muted leading-relaxed">{c.description}</p>
                    <div className="pt-2 border-t border-line text-xs text-muted font-mono space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-accent" aria-hidden="true" />
                        <span>{c.time}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-accent" aria-hidden="true" />
                        <span>{c.room}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Classes list being updated"
                description="Please check in with our hospitality team upon arrival on Sunday morning."
              />
            )}
          </section>

          {/* Drop-off & Pick-up Procedure */}
          <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-3 shadow-xs">
            <h3 className="font-display text-lg font-bold text-ink tracking-tight">Check-in &amp; Collection Security</h3>
            <ul className="font-body text-sm text-muted space-y-2.5">
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4 w-4 mt-0.5 text-accent shrink-0" aria-hidden="true" />
                <span>
                  Check-in opens at 10:15 AM at the Young Saints registration desk in the main foyer.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4 w-4 mt-0.5 text-accent shrink-0" aria-hidden="true" />
                <span>
                  Each child is issued a matching numbered security tag. Only parents/guardians with
                  the matching badge can collect the child.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4 w-4 mt-0.5 text-accent shrink-0" aria-hidden="true" />
                <span>Nut-free environment: please inform leaders of any allergies or medical needs.</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Right column: Registration / Enquiry Form */}
        <aside className="lg:col-span-5" aria-label="Young Saints Registration Form">
          <div className="sticky top-24 border border-line rounded-2xl p-6 sm:p-7 bg-paper shadow-xs space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-ink tracking-tight">Pre-Register Your Child</h2>
              <p className="font-body text-xs text-muted leading-relaxed">
                Save time on Sunday morning by registering your child’s details in advance.
              </p>
            </div>
            <YoungSaintsForm classes={classes} />
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
