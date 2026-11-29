import { Metadata } from 'next';
import { MinistryFocusTemplate } from '@/components/global/MinistryFocusTemplate';

export const metadata: Metadata = {
  title: 'Missions',
  description:
    'Local compassion and global gospel partnership at Open Heavens Christian Centre, Edgware.',
};

export default function MissionsPage() {
  return (
    <MinistryFocusTemplate
      title="Missions"
      description="Serving our local community in Edgware and partnering in gospel work further afield."
      breadcrumbLabel="Missions"
      introHeading="Compassionate service at home and faithful partnership abroad"
      introParagraphs={[
        'Missions begins on our own doorstep in Edgware and extends through prayerful, practical partnership with gospel workers and relief efforts further afield.',
        'We seek to demonstrate the love of Christ in both word and deed—supporting families facing hardship, partnering with local food initiatives, and standing behind vetted mission partners.',
      ]}
      scriptureQuote={{
        text: 'So then, as we have opportunity, let us do good to everyone, and especially to those who are of the household of faith.',
        reference: 'Galatians 6:10',
      }}
      whatWeDo={[
        {
          title: 'Edgware Community Care',
          description:
            'Practical support for local households, seasonal food hampers, and befriending isolated neighbours in Barnet and Harrow.',
        },
        {
          title: 'Global Gospel Partnerships',
          description:
            'Ongoing prayer and financial support for church-planting and pastoral training initiatives.',
        },
        {
          title: 'Humanitarian & Relief Support',
          description:
            'Targeted church collections for emergency relief and community welfare projects.',
        },
      ]}
      howToGetInvolved={[
        'Volunteer with our local community care and hospitality initiatives in Edgware.',
        'Join our monthly missions prayer focus during Midweek Prayer.',
        'Contact our church office if you would like to serve on the Missions Team or learn about current partnerships.',
      ]}
      primaryCta={{ label: 'Enquire about Missions', href: '/contact' }}
      secondaryCta={{ label: 'Support via Giving', href: '/give' }}
    />
  );
}
