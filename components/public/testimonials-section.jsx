import Image from 'next/image';
import Link from 'next/link';
import { Star, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
export function TestimonialsSection({ testimonials = [] }) {
    return (<section className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Testimonials</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            What Our Members Say
          </h2>
          <p className="mt-4 text-muted-foreground">
            Real stories from real members who transformed their lives with us
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (<Card key={index} className="bg-card border-border">
              <CardContent className="p-6">
                <Quote className="w-10 h-10 text-primary/20 mb-4"/>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {`"${testimonial.content}"`}
                </p>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating || 5)].map((_, i) => (<Star key={i} className="w-4 h-4 fill-primary text-primary"/>))}
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-muted text-center text-sm font-semibold text-primary/80 flex items-center justify-center">
                    {testimonial.image ? (
                      <Image src={testimonial.image} alt={testimonial.name} fill className="object-cover"/>
                    ) : (
                      <span>{testimonial.name?.split(' ').map((token) => token[0]).join('').slice(0, 2)}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild variant="secondary">
            <Link href="/reviews">See More Reviews</Link>
          </Button>
        </div>
      </div>
    </section>);
}
