import Image from 'next/image';
import { Instagram, Twitter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
export function TrainersSection({ trainers = [] }) {
    return (<section id="trainers" className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Our Team</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            Meet Our Expert Trainers
          </h2>
          <p className="mt-4 text-muted-foreground">
            Dedicated professionals committed to helping you reach your fitness potential
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trainers.map((trainer, index) => (<Card key={index} className="group overflow-hidden bg-card border-border">
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image src={trainer.image} alt={trainer.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110"/>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <a href={trainer.social.instagram} className="w-10 h-10 rounded-full bg-background/80 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Instagram className="w-5 h-5"/>
                  </a>
                  <a href={trainer.social.twitter} className="w-10 h-10 rounded-full bg-background/80 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Twitter className="w-5 h-5"/>
                  </a>
                </div>
              </div>
              <CardContent className="p-4 text-center">
                <h3 className="font-semibold text-lg">{trainer.name}</h3>
                <p className="text-sm text-primary mt-1">{trainer.specialization}</p>
              </CardContent>
            </Card>))}
        </div>
      </div>
    </section>);
}
