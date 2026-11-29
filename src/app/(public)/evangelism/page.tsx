import { Metadata } from 'next';
import { MinistryFocusTemplate } from '@/components/global/MinistryFocusTemplate';

export const metadata: Metadata = {
  title: 'Evangelism',
  description:
    'Sharing the good news of Jesus Christ with warmth and clarity in Edgware and across North London.',
};

export default function EvangelismPage() {
  return (
    <MinistryFocusTemplate
      title="Evangelism"
      description="Sharing the hope of the gospel with our neighbours in Edgware through conversation, hospitality, and witness."
      breadcrumbLabel="Evangelism"
      introHeading="Bearing witness to the hope we have in Jesus"
      introParagraphs={[
        'We believe the gospel is good news for every person in Edgware and beyond. Our evangelism ministry equips members of the church to speak gently, clearly, and respectfully about Jesus in everyday relationships and local outreach.',
        'Rather than pressure or performance, we seek to listen well, love our neighbours sincerely, and invite people to encounter Christ for themselves.',
      ]}
      scriptureQuote={{
        text: 'Always being prepared to make a defence to anyone who asks you for a reason for the hope that is in you; yet do it with gentleness and respect.',
        reference: '1 Peter 3:15',
      }}
      whatWeDo={[
        {
          title: 'Local Street & Community Outreach',
          description:
            'Friendly outreach in Edgware offering prayer, seasonal literature, and warm invitations to Sunday services.',
        },
        {
          title: 'Invite & Welcome Sundays',
          description:
            'Thoughtfully planned Sunday gatherings and seasonal carol or guest services where friends and colleagues feel at home.',
        },
        {
          title: 'Personal Witness Equipping',
          description:
            'Practical workshops helping believers share their testimony naturally and answer common questions about Christianity.',
        },
      ]}
      howToGetInvolved={[
        'Pray regularly for friends, neighbours, and colleagues who do not yet know Christ.',
        'Join our monthly local outreach team in Edgware — training and pairing are always provided.',
        'Get in touch via our contact page to connect with the evangelism coordinator.',
      ]}
      primaryCta={{ label: 'Join the Outreach Team', href: '/contact' }}
      secondaryCta={{ label: 'View Upcoming Events', href: '/events' }}
    />
  );
}
