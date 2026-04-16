import { LegalPage } from '@/components/public/legal-page';

export const metadata = {
  title: 'Terms of Service - Glory Fitness Gym',
  description: 'Read the terms of service that govern use of the Glory Fitness Gym website and services.',
};

const termsSections = [
  {
    heading: 'Acceptance of Terms',
    content: [
      'By using the Glory Fitness Gym website, you agree to these Terms of Service and any future updates.',
      'If you do not agree with these terms, please do not use the site or submit enquiries.',
    ],
  },
  {
    heading: 'User Responsibilities',
    content: [
      'You agree to provide accurate information when registering or contacting us.',
      'You may not use the website for unlawful purposes or to submit false or harmful content.',
    ],
  },
  {
    heading: 'Intellectual Property',
    content: [
      'All materials on this site, including text, images, and designs, are owned by Glory Fitness Gym or used with permission.',
      'You may not reproduce, distribute, or reuse the site content without express permission.',
    ],
  },
  {
    heading: 'Limitation of Liability',
    content: [
      'Glory Fitness Gym is not responsible for any losses or damages resulting from the use of this website.',
      'We make reasonable efforts to keep information accurate, but cannot guarantee completeness or suitability for your needs.',
    ],
  },
];

export default function TermsOfServicePage() {
  return (<LegalPage title="Terms of Service" description="These Terms of Service explain the rules and expectations for using the Glory Fitness Gym site." sections={termsSections}/>);
}
