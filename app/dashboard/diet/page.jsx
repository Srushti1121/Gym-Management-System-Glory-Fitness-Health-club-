'use client';
import { useEffect, useState } from 'react';
import { Utensils, Droplets, Apple, Beef, Wheat } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { fetchMemberProfile, getMemberDietPlan } from '@/lib/member-data';

export default function DietPage() {
  const { user, userProfile } = useAuth();
  const [memberProfile, setMemberProfile] = useState(userProfile);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user?.uid) return;
      try {
        const profile = await fetchMemberProfile(user.uid);
        if (active && profile) {
          setMemberProfile(profile);
          setLoadError('');
        }
      } catch (error) {
        if (!active) return;
        console.error('Failed to load member diet profile:', error);
        setLoadError('Live diet updates could not be loaded right now.');
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.uid, userProfile]);

  const dietPlan = getMemberDietPlan(memberProfile);
  const meals = dietPlan.meals || [];
  const totalCalories = meals.reduce((sum, meal) => sum + Number(meal.calories || 0), 0);
  const totalProtein = meals.reduce((sum, meal) => sum + Number(meal.protein || 0), 0);
  const totalCarbs = meals.reduce((sum, meal) => sum + Number(meal.carbs || 0), 0);
  const totalFats = meals.reduce((sum, meal) => sum + Number(meal.fats || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Diet Plan</h1>
        <p className="text-muted-foreground mt-1">
          Latest nutrition guidance from your trainer
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { icon: Utensils, label: 'Calories', value: `${totalCalories}`, sub: `${dietPlan.calories || totalCalories} kcal` },
          { icon: Beef, label: 'Protein', value: `${totalProtein}g`, sub: 'Daily target' },
          { icon: Wheat, label: 'Carbs', value: `${totalCarbs}g`, sub: 'Daily target' },
          { icon: Apple, label: 'Fats', value: `${totalFats}g`, sub: 'Daily target' },
          { icon: Droplets, label: 'Water', value: `${dietPlan.waterLitres || '4'}L`, sub: 'Hydration goal' },
        ].map((item) => (
          <Card key={item.label} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-bold">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Meal Plan</CardTitle>
          <CardDescription>{dietPlan.goal || 'Trainer-assigned diet goal'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {meals.map((meal, index) => (
            <div key={`${meal.name}-${index}`} className="rounded-lg bg-secondary/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Utensils className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{meal.name}</h3>
                    <p className="text-sm text-muted-foreground">{meal.time}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary">{meal.calories} kcal</p>
                  <p className="text-xs text-muted-foreground">
                    P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fats}g
                  </p>
                </div>
              </div>
              <ul className="space-y-1">
                {(meal.items || []).map((item, itemIndex) => (
                  <li key={`${item}-${itemIndex}`} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
