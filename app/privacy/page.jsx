import { LegalPage } from '@/components/public/legal-page';

export const metadata = {
  title: 'Privacy Policy - Glory Fitness Gym',
  description: 'Review the privacy practices and data usage policies for Glory Fitness Gym.',
};

const privacySections = [
  {
    heading: 'Information We Collect',
    content: [
      'We collect information you provide directly, such as name, email, phone number, and enquiry details when you contact us through the website.',
      'We also collect usage data automatically through analytics and site interactions to improve our services and personalize your experience.',
    ],
  },
  {
    heading: 'How We Use Your Information',
    content: [
      'Your information helps us respond to enquiries, deliver messages, send notifications, and continuously improve our website and services.',
      'We do not sell or share your personal data with third parties for marketing purposes without your consent.',
    ],
  },
  {
    heading: 'Cookies and Tracking',
    content: [
      'We may use cookies and similar technologies to enhance site performance, remember preferences, and analyze usage patterns.',
      'You can manage or disable cookies through your browser settings, but some features of the site may require cookies to function properly.',
    ],
  },
  {
    heading: 'Your Rights',
    content: [
      'You can request access to the personal information we hold about you, ask for corrections, or request deletion where applicable.',
      'If you have privacy concerns, please contact the site owner using the contact details provided on the website.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (<LegalPage title="Privacy Policy" description="This Privacy Policy explains how Glory Fitness Gym collects, uses, and protects your information." sections={privacySections}/>);
}
