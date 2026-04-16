import { LegalPage } from '@/components/public/legal-page';

export const metadata = {
  title: 'Refund Policy - Glory Fitness Gym',
  description: 'Understand the refund policy for enquiries, services, and memberships at Glory Fitness Gym.',
};

const refundSections = [
  {
    heading: 'Refund Eligibility',
    content: [
      'Refunds are handled on a case-by-case basis and depend on the service or membership agreement you have with Glory Fitness Gym.',
      'If you made a payment and believe you are eligible for a refund, please contact the owner or admin directly for assistance.',
    ],
  },
  {
    heading: 'Requesting a Refund',
    content: [
      'Submit your refund request through the contact form or by reaching out to the gym owner directly.',
      'Please include your payment details, membership information, and the reason for the refund request.',
    ],
  },
  {
    heading: 'Processing Time',
    content: [
      'Refund requests may take up to 14 business days to review and process.',
      'You will be notified if additional information is required to complete the refund.',
    ],
  },
  {
    heading: 'Exceptions',
    content: [
      'Some purchases or service agreements may not be eligible for refunds depending on the terms of the membership or program.',
      'Refund decisions are ultimately at the discretion of Glory Fitness Gym and its management.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (<LegalPage title="Refund Policy" description="Review the refund policy for services and memberships offered by Glory Fitness Gym." sections={refundSections}/>);
}
