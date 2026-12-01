import { Metadata } from 'next';
import { PageShell } from '@/components/global/PageShell';
import { getSiteSettings } from '@/lib/data/db';
import { EmptyState } from '@/components/global/EmptyState';
import { Building2, ShieldCheck, CreditCard, Lock } from 'lucide-react';
import { CTAButton } from '@/components/ui/CTAButton';

export const metadata: Metadata = {
  title: 'Give Online & Tithes',
  description:
    'Support the mission and local outreach of Open Heavens Christian Centre in Edgware. Secure bank transfer, Gift Aid declarations, and online giving options.',
};

export default async function GivePage() {
  const settings = await getSiteSettings();

  if (!settings) {
    return (
      <PageShell
        title="Giving &amp; Stewardship"
        breadcrumbs={[{ label: 'Give' }]}
      >
        <EmptyState
          title="Donation details temporarily unavailable"
          description="We are currently unable to retrieve banking details from the server. Please visit in person or contact the church office."
        />
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Giving &amp; Stewardship"
      description="Thank you for partnering with us in generosity. Every gift enables local outreach in Edgware, pastoral care, and discipleship across North London."
      breadcrumbs={[{ label: 'Give' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left column: Giving options */}
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Direct Bank Transfer */}
          <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-6 shadow-xs">
            <div className="flex items-center gap-3">
              <Building2 className="h-6 w-6 text-accent" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-bold text-ink tracking-tight">Direct Bank Transfer (BACS)</h2>
                <p className="font-body text-xs text-muted">
                  Our preferred method: 100% of your donation reaches the charity without card fees.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-paper p-5 rounded-xl border border-line">
              <div>
                <span className="block font-mono-meta text-xs uppercase font-semibold text-muted">
                  Bank Name
                </span>
                <span className="font-medium text-ink">{settings.bank_name}</span>
              </div>
              <div>
                <span className="block font-mono-meta text-xs uppercase font-semibold text-muted">
                  Account Name
                </span>
                <span className="font-medium text-ink">{settings.bank_account_name}</span>
              </div>
              <div>
                <span className="block font-mono-meta text-xs uppercase font-semibold text-muted">
                  Sort Code
                </span>
                <span className="font-mono font-medium text-ink">{settings.bank_sort_code}</span>
              </div>
              <div>
                <span className="block font-mono-meta text-xs uppercase font-semibold text-muted">
                  Account Number
                </span>
                <span className="font-mono font-medium text-ink">
                  {settings.bank_account_number}
                </span>
              </div>
            </div>

            <p className="font-body text-xs text-muted leading-relaxed">
              <strong className="text-ink">Payment Reference:</strong> Please specify your transfer reference as{' '}
              <code className="bg-paper border border-line px-1.5 py-0.5 rounded text-ink font-mono">
                TITHE
              </code>
              ,{' '}
              <code className="bg-paper border border-line px-1.5 py-0.5 rounded text-ink font-mono">
                OFFERING
              </code>
              , or{' '}
              <code className="bg-paper border border-line px-1.5 py-0.5 rounded text-ink font-mono">
                BUILDING
              </code>{' '}
              followed by your surname.
            </p>
          </section>

          {/* 2. UK Gift Aid Declaration */}
          <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-ink font-semibold">
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold tracking-tight">Boost Your Giving with UK Gift Aid (+25%)</h2>
            </div>
            <p className="font-body text-sm text-muted leading-relaxed">{settings.gift_aid_notice}</p>
            <div className="p-4 rounded-xl border border-line bg-paper text-xs text-muted font-body space-y-2">
              <p>
                <strong className="text-ink">Gift Aid Declaration Criteria:</strong> You must be an individual UK
                taxpayer and have paid an amount of UK Income Tax and/or Capital Gains Tax equal to
                the amount that all charities and CASCs will reclaim on your donations in that tax year.
              </p>
              <p>
                To register your Gift Aid declaration with our finance office, email us with your
                full name and UK postcode at our church office.
              </p>
            </div>
          </section>

          {/* 3. Secure Card / Recurring Giving (Stripe placeholder) */}
          <section className="border border-line rounded-2xl p-6 sm:p-8 bg-surface/60 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-ink font-semibold">
              <CreditCard className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold tracking-tight">Debit / Credit Card &amp; Recurring Giving</h2>
            </div>
            <p className="font-body text-sm text-muted leading-relaxed">
              Set up a secure debit/credit card donation or scheduled recurring monthly gift.
            </p>

            <div className="border border-dashed border-line rounded-xl p-6 bg-paper text-center space-y-3">
              <Lock className="h-6 w-6 mx-auto text-accent" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-ink">
                Secure Stripe Checkout Integration
              </p>
              <p className="font-body text-xs text-muted max-w-sm mx-auto">
                Card processing integration will be connected with our registered charity Stripe
                account during the visual polish phase.
              </p>
              <div className="pt-2">
                <CTAButton size="md" variant="outline" disabled>
                  Donate by Card (Coming Soon)
                </CTAButton>
              </div>
            </div>
          </section>
        </div>

        {/* Right column: Charity transparency & FAQ */}
        <aside className="lg:col-span-4" aria-label="Charity Financial Information">
          <div className="border border-line rounded-2xl p-6 sm:p-7 bg-paper shadow-xs space-y-6 sticky top-24">
            <h3 className="font-display text-lg font-bold text-ink tracking-tight">Registered Charity Details</h3>

            <div className="space-y-3 font-body text-xs text-muted leading-relaxed">
              <p>
                <strong className="text-ink">Charity Commission No.:</strong> {settings.charity_number}
              </p>
              <p>
                <strong className="text-ink">Governing Body:</strong> Board of Trustees, Open Heavens Christian Centre
              </p>
              <p>
                Open Heavens Christian Centre operates in strict compliance with the UK Charities Act
                and submits annual audited returns to the Charity Commission for England and Wales.
              </p>
            </div>

            <div className="pt-4 border-t border-line space-y-3 text-xs text-muted font-body">
              <h4 className="font-display font-bold text-sm text-ink">Fund Allocations</h4>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Edgware community food support &amp; outreach</li>
                <li>Youth &amp; children’s education equipment</li>
                <li>Auditorium upkeep &amp; facilities</li>
                <li>Missions and benevolent relief</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
