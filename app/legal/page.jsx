import Link from 'next/link';

export const metadata = {
  title: 'Legal - Glory Fitness Gym',
  description: 'Explore the legal documents for Glory Fitness Gym, including privacy, terms, and refund policy.',
};

const legalItems = [
  { href: '/privacy', label: 'Privacy Policy', description: 'Learn how we collect and protect your information.' },
  { href: '/terms', label: 'Terms of Service', description: 'Review the rules for using our website and services.' },
  { href: '/refund', label: 'Refund Policy', description: 'Find out how refund requests are handled.' },
];

export default function LegalIndexPage() {
  return (
    <main className="min-h-screen bg-background text-foreground py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card/95 p-10 shadow-xl shadow-black/10 backdrop-blur-xl mb-10">
          <p className="text-sm uppercase tracking-[0.24em] text-primary font-semibold mb-4">Legal</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">Glory Fitness Legal Center</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Review our core legal documents for privacy, terms, and refunds. Choose a policy below to learn more.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {legalItems.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-3xl border border-border bg-secondary/50 p-6 transition hover:border-primary hover:bg-primary/5">
              <h2 className="text-xl font-semibold text-white mb-2">{item.label}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
