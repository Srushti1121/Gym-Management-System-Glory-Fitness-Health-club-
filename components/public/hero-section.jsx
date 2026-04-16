import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play } from 'lucide-react';
export function HeroSection({ hero, brand }) {
    const stats = hero?.stats || [];
    return (<section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{
            backgroundImage: `url(${hero?.backgroundImage || '/mainimg.avif'})`,
        }}/>
        <div className="absolute inset-0 bg-black/80"/>
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent"/>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"/>
            <span className="text-sm font-medium text-primary">{hero?.badge}</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-balance">
            {hero?.title}{' '}
            <span className="text-primary">{hero?.highlight}</span>
          </h1>
          
          <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
            {hero?.description || brand?.description}
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Button size="lg" asChild className="group shadow-[0_20px_80px_rgba(124,58,237,0.22)]">
              <Link href="/signup">
                Join Now
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform"/>
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#plans">
                <Play className="mr-2 h-4 w-4"/>
                View Plans
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8">
            {stats.map((stat) => (<div key={stat.label}>
                <div className="text-3xl sm:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1 h-2 bg-primary rounded-full animate-bounce"/>
        </div>
      </div>
    </section>);
}
