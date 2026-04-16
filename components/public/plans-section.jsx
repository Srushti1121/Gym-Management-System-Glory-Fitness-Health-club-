import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
export function PlansSection({ plans = [] }) {
    const visiblePlans = plans.slice(0, 3);
    return (<section id="plans" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Membership Plans</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            Choose Your Perfect Plan
          </h2>
          <p className="mt-4 text-muted-foreground">
            Flexible membership options designed to fit your lifestyle and budget
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {visiblePlans.map((plan, index) => (<Card key={index} className={cn('relative overflow-hidden transition-all duration-300 hover:scale-105', plan.popular
                ? 'border-primary bg-gradient-to-b from-primary/10 to-transparent'
                : 'border-border')}>
              {plan.popular && (<div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  Most Popular
                </div>)}
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">₹{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.duration}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (<li key={featureIndex} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary"/>
                      </div>
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>))}
                </ul>
                <Button asChild className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                  <Link href="/signup">Get Started</Link>
                </Button>
              </CardContent>
            </Card>))}
        </div>
      </div>
    </section>);
}
