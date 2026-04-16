import { Award, Dumbbell, Apple, UserCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
const iconMap = {
    award: Award,
    dumbbell: Dumbbell,
    apple: Apple,
    'user-check': UserCheck,
};
export function FeaturesSection({ features = [] }) {
    return (<section className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            Everything You Need to Achieve Your Fitness Goals
          </h2>
          <p className="mt-4 text-muted-foreground">
            We provide comprehensive fitness solutions tailored to your needs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const FeatureIcon = iconMap[feature.icon] || Award;
            return (<Card key={index} className="group bg-card hover:bg-card/80 border-border hover:border-primary/50 transition-all duration-300">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <FeatureIcon className="w-6 h-6 text-primary"/>
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>);
        })}
        </div>
      </div>
    </section>);
}
