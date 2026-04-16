'use client';
import { useEffect, useState } from 'react';
import { Dumbbell, Clock, Flame, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { fetchMemberProfile, getMemberWorkoutPlan } from '@/lib/member-data';

export default function WorkoutPage() {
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
        console.error('Failed to load member workout profile:', error);
        setLoadError('Live workout updates could not be loaded right now.');
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.uid, userProfile]);

  const workoutPlan = getMemberWorkoutPlan(memberProfile);
  const planDays = workoutPlan.days || [];
  const todayPlan = planDays[0] || { focus: 'No workout assigned yet', exercises: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Workout Plan</h1>
        <p className="text-muted-foreground mt-1">
          Latest workout plan shared by your trainer
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl">{workoutPlan.title || "Today's Workout"}</CardTitle>
              <CardDescription className="mt-1 text-base">{todayPlan.focus}</CardDescription>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="flex items-center gap-1 text-primary">
                  <Clock className="h-4 w-4" />
                  <span className="font-semibold">{todayPlan.duration || '60 min'}</span>
                </div>
                <span className="text-xs text-muted-foreground">Duration</span>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1 text-primary">
                  <Flame className="h-4 w-4" />
                  <span className="font-semibold">{todayPlan.calories || '400'}</span>
                </div>
                <span className="text-xs text-muted-foreground">Calories</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {todayPlan.exercises?.length === 0 && (
            <div className="rounded-lg bg-background/50 p-4 text-sm text-muted-foreground">
              Your trainer has not added exercises yet.
            </div>
          )}

          {todayPlan.exercises?.map((exercise, index) => (
            <div key={`${exercise.name}-${index}`} className="flex items-center justify-between rounded-lg bg-background/50 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Dumbbell className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{exercise.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {exercise.sets} sets x {exercise.reps} reps
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Rest</p>
                <p className="font-medium">{exercise.rest}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Weekly Training View
          </CardTitle>
          <CardDescription>{workoutPlan.goal || 'Trainer-assigned training goal'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {planDays.map((day, index) => (
            <div key={`${day.day}-${index}`} className="rounded-lg bg-secondary/50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{day.day}</p>
                  <p className="text-sm text-muted-foreground">{day.focus}</p>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{day.duration}</p>
                  <p>{day.exercises?.length || 0} exercises</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
