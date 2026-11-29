import { Metadata } from 'next';
import { MinistryFocusTemplate } from '@/components/global/MinistryFocusTemplate';

export const metadata: Metadata = {
  title: 'Discipleship',
  description:
    'Growing in Scripture, prayer, and Christian maturity together at Open Heavens Christian Centre, Edgware.',
};

export default function DiscipleshipPage() {
  return (
    <MinistryFocusTemplate
      title="Discipleship"
      description="Learning to follow Jesus together in everyday life across Edgware and North London."
      breadcrumbLabel="Discipleship"
      introHeading="Growing steadily in the grace and knowledge of Christ"
      introParagraphs={[
        'Following Jesus is a lifelong journey best walked in community. At Open Heavens Christian Centre, discipleship is not limited to a Sunday sermon; it happens around open Bibles, honest conversations, and faithful encouragement throughout the week.',
        'Whether you are taking your first steps in the Christian faith or seeking deeper grounding in Scripture, we offer clear pathways to grow.',
      ]}
      scriptureQuote={{
        text: 'And what you have heard from me in the presence of many witnesses entrust to faithful men, who will be able to teach others also.',
        reference: '2 Timothy 2:2',
      }}
      whatWeDo={[
        {
          title: 'Foundations of Faith',
          description:
            'Guided sessions for new believers and those preparing for water baptism, covering the core truths of the Christian faith.',
        },
        {
          title: 'Midweek Bible Study',
          description:
            'Walking verse by verse through Scripture together each Wednesday evening with space for questions and prayer.',
        },
        {
          title: 'Home Groups',
          description:
            'Small neighbourhood gatherings across Edgware and North London where friendships deepen and faith is applied to daily life.',
        },
      ]}
      howToGetInvolved={[
        'Join our Midweek Bible Study on Wednesday evenings in person or online.',
        'Visit a local Home Group in your area to study Scripture and pray with neighbours.',
        'Speak with a member of the pastoral team on Sunday or send an enquiry to join our next Foundations class.',
      ]}
      primaryCta={{ label: 'Enquire about Discipleship', href: '/contact' }}
      secondaryCta={{ label: 'Explore Home Groups', href: '/home-groups' }}
    />
  );
}
