'use client';
import { useEffect, useMemo, useState } from 'react';
import { Calendar, Dumbbell, Utensils, TrendingUp, Clock, Target, Bell, RefreshCw, Star, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { getMemberWorkoutPlan } from '@/lib/member-data';
import {
  addMemberReview,
  createTrainerChangeRequest,
  fetchMemberReview,
  fetchMemberTrainerChangeRequests,
  fetchNotificationsForUser,
} from '@/lib/dashboard-data';
import { getFirstError, validateRequired } from '@/lib/validation';

function getWorkoutForToday(plan) {
  const dayName = new Date().toLocaleDateString(undefined, { weekday: 'long' });
  const workoutDay = plan?.days?.find((item) => item.day?.toLowerCase() === dayName.toLowerCase()) || plan?.days?.[0];
  return workoutDay?.exercises || [];
}

function formatDate(value) {
  if (!value) return 'Unknown date';
  const date =
    typeof value?.toDate === 'function'
      ? value.toDate()
      : typeof value?.seconds === 'number'
      ? new Date(value.seconds * 1000)
      : new Date(value);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const motivationalQuotes = [
  'The only bad workout is the one that didn’t happen.',
  'Strength does not come from what you can do. It comes from overcoming the things you once thought you couldn’t.',
  'Push yourself because no one else is going to do it for you.',
  'Success starts with self-discipline. Keep showing up.',
  'Small progress is still progress—keep going.',
];

export function MemberDashboard() {
  const { user, userProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [requestReason, setRequestReason] = useState('');
  const [requestError, setRequestError] = useState('');
  const [requestSuccess, setRequestSuccess] = useState('');
  const [requestStatus, setRequestStatus] = useState('');
  const [dashboardError, setDashboardError] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [existingReview, setExistingReview] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      if (!user?.uid) return;

      const [notificationResult, requestResult] = await Promise.allSettled([
        fetchNotificationsForUser(user.uid, userProfile?.role || 'member'),
        fetchMemberTrainerChangeRequests(user.uid),
      ]);

      if (!active) return;

      if (notificationResult.status === 'fulfilled') {
        setNotifications(notificationResult.value.slice(0, 3));
      } else {
        console.error('Failed to load member notifications:', notificationResult.reason);
      }

      if (requestResult.status === 'fulfilled') {
        const pendingRequest = requestResult.value.find((item) => item.status === 'pending');
        setRequestStatus(
          pendingRequest
            ? pendingRequest.requestedTrainerName
              ? `Pending request for ${pendingRequest.requestedTrainerName}`
              : 'Your trainer change request is pending admin approval.'
            : ''
        );
      } else {
        console.error('Failed to load trainer change requests:', requestResult.reason);
      }

      if (
        notificationResult.status === 'rejected' &&
        requestResult.status === 'rejected'
      ) {
        setDashboardError('We could not load some live dashboard data right now.');
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, [user?.uid, userProfile?.role]);

  useEffect(() => {
    let active = true;

    async function loadReview() {
      if (!user?.uid) return;
      const review = await fetchMemberReview(user.uid);
      if (!active) return;
      setExistingReview(review);
    }

    loadReview();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const assignedTrainerName = userProfile?.assignedTrainerName || 'Not assigned yet';
  const membershipValue = userProfile?.plan
    ? `${userProfile.plan.charAt(0).toUpperCase()}${userProfile.plan.slice(1)}`
    : 'Standard';

  const membershipStartDate = userProfile?.membershipStartDate
    ? new Date(userProfile.membershipStartDate)
    : null;
  const membershipEndDate = userProfile?.membershipEndDate
    ? new Date(userProfile.membershipEndDate)
    : null;
  const membershipDurationDays = userProfile?.membershipDurationDays || 30;
  const daysRemaining = membershipEndDate
    ? Math.max(0, Math.ceil((membershipEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;
  const isMembershipExpired = membershipEndDate ? daysRemaining === 0 : false;
  const membershipStatus = membershipEndDate
    ? isMembershipExpired
      ? 'Expired'
      : `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} remaining`
    : 'Validity to be updated';

  const stats = [
    {
      title: 'Days Active',
      value: '18',
      subtitle: 'This month',
      icon: Calendar,
      trend: '+3 from last month',
    },
    {
      title: 'Workouts Completed',
      value: '24',
      subtitle: 'Total sessions',
      icon: Dumbbell,
      trend: '8 this week',
    },
    {
      title: 'Calories Burned',
      value: '12,450',
      subtitle: 'This month',
      icon: TrendingUp,
      trend: '+15% vs last month',
    },
    {
      title: 'Membership',
      value: membershipValue,
      subtitle: userProfile?.membershipEndDate ? `Valid till ${userProfile.membershipEndDate}` : 'Validity to be updated',
      icon: Target,
      trend: assignedTrainerName,
    },
  ];

  const scheduleRecords = userProfile?.scheduleRecords || {};

  const workoutPlan = getMemberWorkoutPlan(userProfile);
  const todayExercises = getWorkoutForToday(workoutPlan);
  const workoutDayName = workoutPlan?.days?.find((item) => item.day?.toLowerCase() === new Date().toLocaleDateString(undefined, { weekday: 'long' }).toLowerCase())?.day || workoutPlan?.days?.[0]?.day || 'Today';

  const bodyInfo = userProfile?.bodyInfo || {};
  const bmi = bodyInfo.heightCm && bodyInfo.weightKg
    ? (Number(bodyInfo.weightKg) / Math.pow(Number(bodyInfo.heightCm) / 100, 2)).toFixed(1)
    : null;
  const bodyGoal = bodyInfo.goal || userProfile?.fitnessGoal || 'Not set';
  const progressValue = bodyInfo.progress
    ? Number(String(bodyInfo.progress).replace('%', '').trim())
    : null;
  const validProgress = progressValue !== null && !Number.isNaN(progressValue) ? Math.max(0, Math.min(100, progressValue)) : null;
  const progressStatus = validProgress !== null
    ? validProgress >= 80
      ? 'Great work — you’re near your goal!' 
      : validProgress >= 50
      ? 'Nice progress. Keep building the habit!' 
      : 'Keep pushing — every workout counts!'
    : 'Ask your trainer to update your progress details.';
  const progressLabel = validProgress !== null ? `${validProgress}% completed` : 'Progress not set yet.';
  const motivationalQuote = useMemo(
    () => motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)],
    [userProfile?.uid]
  );

  const upcomingSchedule = Object.entries(scheduleRecords)
    .map(([date, schedule]) => ({
      date,
      day: schedule.day || new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      activity: schedule.activity || 'Training Session',
      time: schedule.time || 'TBD',
      trainer: schedule.trainerName || assignedTrainerName,
    }))
    .sort((left, right) => left.date.localeCompare(right.date))
    .slice(0, 3);


  async function handleTrainerChangeRequest() {
    setRequestError('');
    setRequestSuccess('');

    const errorMessage = getFirstError({
      reason: validateRequired(requestReason, 'Reason'),
    });

    if (errorMessage) {
      setRequestError(errorMessage);
      return;
    }

    if (!userProfile?.uid) {
      setRequestError('Unable to submit trainer change request right now.');
      return;
    }

    await createTrainerChangeRequest({
      member: userProfile,
      reason: requestReason.trim(),
    });

    setRequestStatus('Your trainer change request is pending admin approval.');
    setRequestSuccess('Trainer change request sent to admin for approval.');
    setRequestReason('');
  }

  async function handleSubmitReview() {
    setReviewError('');
    setReviewSuccess('');

    if (existingReview) {
      setReviewError('You have already submitted a review.');
      return;
    }

    const message = getFirstError({
      reviewText: validateRequired(reviewText, 'Review text'),
      rating: reviewRating >= 1 && reviewRating <= 5 ? '' : 'Please select a rating between 1 and 5.',
    });

    if (message) {
      setReviewError(message);
      return;
    }

    if (!userProfile?.uid) {
      setReviewError('Unable to submit review right now.');
      return;
    }

    const reviewPayload = {
      memberUid: userProfile.uid,
      memberName: userProfile.name || 'Member',
      reviewText: reviewText.trim(),
      rating: reviewRating,
      createdByUid: userProfile.uid,
      createdByName: userProfile.name || 'Member',
    };

    await addMemberReview(reviewPayload);
    setExistingReview({ ...reviewPayload, createdAt: new Date(), id: userProfile.uid });
    setReviewText('');
    setReviewSuccess('Thank you! Your review has been submitted.');
  }

  return (
    <div className="space-y-6">
      {dashboardError && <p className="text-sm text-destructive">{dashboardError}</p>}

      <Card className="bg-card border-border p-6 mb-6">
        <CardHeader>
          <CardTitle>Share Your Review</CardTitle>
          <CardDescription>Tell others how your gym experience is going.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reviewError && <p className="text-sm text-destructive">{reviewError}</p>}
          {reviewSuccess && <p className="text-sm text-green-500">{reviewSuccess}</p>}
          {existingReview ? (
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm text-muted-foreground">You have already submitted a review. Thank you!</p>
              <p className="mt-4 text-sm text-muted-foreground">{existingReview.reviewText}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Submitted on {formatDate(existingReview.createdAt)}
              </p>
            </div>
          ) : (
            <>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                placeholder="Write a review about your gym experience..."
              />
              <div className="grid gap-2 sm:grid-cols-[100px_1fr] sm:items-center">
                <label className="text-sm font-medium">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setReviewRating(value)}
                      className={`rounded-full p-2 transition-colors ${
                        reviewRating >= value
                          ? 'bg-primary/10 text-primary'
                          : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                      }`}
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                    >
                      <Star
                        className="h-5 w-5"
                        fill={reviewRating >= value ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleSubmitReview}>Submit Review</Button>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 mb-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Membership Status</p>
          <p className="text-2xl font-bold mt-2">{membershipValue}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {userProfile?.membershipEndDate ? `Valid till ${membershipEndDate.toLocaleDateString()}` : membershipStatus}
          </p>
          {membershipStartDate && (
            <p className="text-sm text-muted-foreground mt-1">
              Started on {membershipStartDate.toLocaleDateString()}
            </p>
          )}
          {daysRemaining !== null && (
            <p className={`text-sm mt-2 ${isMembershipExpired ? 'text-destructive' : 'text-primary'}`}>
              {membershipStatus}
            </p>
          )}
          {isMembershipExpired && (
            <p className="text-sm text-destructive mt-2">
              Your membership has expired. Please renew to restore access.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-xs text-primary mt-3">{stat.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Body Info
            </CardTitle>
            <CardDescription>Quick health and goal summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Height</p>
                <p className="mt-1 font-semibold">{bodyInfo.heightCm || '—'} cm</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="mt-1 font-semibold">{bodyInfo.weightKg || '—'} kg</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Age</p>
                <p className="mt-1 font-semibold">{bodyInfo.age || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Gender</p>
                <p className="mt-1 font-semibold">{bodyInfo.gender || '—'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">BMI</p>
                <p className="mt-1 font-semibold">{bmi || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Body Fat</p>
                <p className="mt-1 font-semibold">{bodyInfo.bodyFat || '—'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Chest</p>
                <p className="mt-1 font-semibold">{bodyInfo.chest || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Waist</p>
                <p className="mt-1 font-semibold">{bodyInfo.waist || '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Goal
            </CardTitle>
            <CardDescription>Current fitness objective</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{bodyGoal}</p>
            <p className="text-sm text-muted-foreground mt-3">Keep your trainer updated as goals change.</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Progress Tracker
            </CardTitle>
            <CardDescription>See your latest performance progress</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{progressLabel}</p>
            <p className="text-sm text-muted-foreground mt-2">{progressStatus}</p>
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-secondary/50">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: validProgress !== null ? `${validProgress}%` : '0%' }}
              />
            </div>
            {validProgress === null && (
              <p className="text-xs text-muted-foreground mt-2">
                Ask your trainer to log your progress so you can track improvements over time.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              Motivation
            </CardTitle>
            <CardDescription>Daily inspiration to keep you moving</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">“{motivationalQuote}”</p>
            <p className="text-sm text-muted-foreground mt-4">
              Stay focused and keep building healthy habits—every visit brings you closer to your goals.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-primary" />
              {`${workoutDayName} Workout`}
            </CardTitle>
            <CardDescription>{workoutPlan?.goal || 'Assigned workout plan'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayExercises.length > 0 ? (
                todayExercises.map((exercise, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          exercise.completed ? 'bg-primary border-primary' : 'border-muted-foreground'
                        }`}
                      >
                        {exercise.completed && (
                          <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className={exercise.completed ? 'line-through text-muted-foreground' : ''}>{exercise.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{exercise.sets || exercise.reps || 'Sets info'}</span>
                  </div>
                ))
              ) : (
                <div className="rounded-lg bg-secondary/50 p-4 text-sm text-muted-foreground">
                  No workout scheduled for today. Check back with your trainer for updates.
                </div>
              )}
            </div>
            <Button className="w-full mt-4" asChild disabled={isMembershipExpired}>
              {isMembershipExpired ? (
                <span>Renew Membership to View</span>
              ) : (
                <Link href="/dashboard/workout">View Full Workout</Link>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Upcoming Schedule
            </CardTitle>
            <CardDescription>Your next training sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingSchedule.map((session, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{session.activity}</span>
                      <span className="text-sm text-primary">{session.day}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-muted-foreground">{session.trainer}</span>
                      <span className="text-sm text-muted-foreground">{session.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link href="/dashboard/schedule">View Full Schedule</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Latest Notifications
            </CardTitle>
            <CardDescription>Holiday alerts, plan reminders, and gym updates.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.length === 0 && (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No notifications yet.
              </div>
            )}

            {notifications.map((notification) => (
              <div key={notification.id} className="rounded-lg bg-secondary/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{notification.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(notification.createdAt)}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary capitalize">
                    {notification.type || 'info'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{notification.message}</p>
              </div>
            ))}

            <Button variant="outline" className="w-full" asChild>
              <a href="/dashboard/notifications">View All Notifications</a>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary" />
              Trainer Change Request
            </CardTitle>
            <CardDescription>
              Current trainer: {assignedTrainerName}. Tell admin why you need a change and they will review it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {requestStatus && <p className="text-sm text-primary">{requestStatus}</p>}
            {requestError && <p className="text-sm text-destructive">{requestError}</p>}
            {requestSuccess && <p className="text-sm text-green-500">{requestSuccess}</p>}

            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for Change</label>
              <textarea
                value={requestReason}
                onChange={(e) => setRequestReason(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                placeholder="Tell admin why you want to change your trainer."
              />
            </div>

            <Button className="w-full" onClick={handleTrainerChangeRequest} disabled={Boolean(requestStatus)}>
              Request Trainer Change
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-primary" />
            {"Today's Nutrition"}
          </CardTitle>
          <CardDescription>Your daily meal plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { meal: 'Breakfast', time: '7:00 AM', calories: 450, items: 'Oatmeal, Eggs, Banana' },
              { meal: 'Lunch', time: '12:30 PM', calories: 650, items: 'Grilled Chicken, Rice, Veggies' },
              { meal: 'Pre-Workout', time: '5:00 PM', calories: 200, items: 'Protein Shake, Apple' },
              { meal: 'Dinner', time: '8:00 PM', calories: 550, items: 'Salmon, Quinoa, Salad' },
            ].map((meal, index) => (
              <div key={index} className="p-4 rounded-lg bg-secondary/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{meal.meal}</span>
                  <span className="text-xs text-muted-foreground">{meal.time}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{meal.items}</p>
                <span className="text-xs text-primary font-medium">{meal.calories} kcal</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 p-4 rounded-lg bg-primary/10">
            <span className="font-medium">Total Daily Calories</span>
            <span className="text-xl font-bold text-primary">1,850 kcal</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
