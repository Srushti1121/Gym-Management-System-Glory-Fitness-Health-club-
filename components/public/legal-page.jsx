import Link from 'next/link';

export function LegalPage({ title, description, sections }) {
  return (
    <main className="min-h-screen bg-background text-foreground py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 rounded-3xl border border-border bg-card/95 p-10 shadow-xl shadow-black/10 backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-primary font-semibold mb-4">Legal</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">{title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">{description}</p>
        </div>

        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.heading} className="rounded-3xl border border-border bg-secondary/50 p-8">
              <h2 className="text-2xl font-semibold text-white mb-4">{section.heading}</h2>
              {section.content.map((paragraph, index) => (
                <p key={index} className="text-base text-muted-foreground leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link href="/" className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-700">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
