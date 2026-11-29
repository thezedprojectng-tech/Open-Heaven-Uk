import { Metadata } from 'next';
import { MinistryFocusTemplate } from '@/components/global/MinistryFocusTemplate';

export const metadata: Metadata = {
  title: 'Prayer Ministry',
  description:
    'Corporate intercession, prayer requests, and pastoral prayer support at Open Heavens Christian Centre.',
};

export default function PrayerMinistryPage() {
  return (
    <MinistryFocusTemplate
      title="Prayer Ministry"
      description="Seeking God together in faithful intercession for our church, our families, and our city."
      breadcrumbLabel="Prayer Ministry"
      introHeading="Everything we do is undergirded by prayer"
      introParagraphs={[
        'Prayer is not a footnote to church life; it is the lifeline of our fellowship. We gather regularly to thank God, intercede for those in need, and seek His wisdom for Edgware and the wider church.',
        'If you are carrying a heavy burden, facing a difficult decision, or giving thanks for answered prayer, our prayer team would be honoured to stand with you.',
      ]}
      scriptureQuote={{
        text: 'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.',
        reference: 'Philippians 4:6',
      }}
      whatWeDo={[
        {
          title: 'Sunday Altar & Pastoral Prayer',
          description:
            'Trained members of our prayer team are available after every Sunday service to pray with anyone seeking support.',
        },
        {
          title: 'Midweek Prayer & Intercession',
          description:
            'Gathering each Wednesday evening to pray for our congregation, local schools, civic leaders, and global missions.',
        },
        {
          title: 'Confidential Prayer Chain',
          description:
            'A dedicated team praying faithfully over submitted prayer requests in strict confidence.',
        },
      ]}
      howToGetInvolved={[
        'Submit a confidential prayer request online at any time via our Contact page.',
        'Join us on Wednesday evenings for Midweek Bible Study & Prayer.',
        'Speak to our pastoral team if you feel called to serve as part of the Sunday prayer ministry.',
      ]}
      primaryCta={{ label: 'Submit a Prayer Request', href: '/contact' }}
      secondaryCta={{ label: 'View Service Times', href: '/im-new' }}
    />
  );
}
