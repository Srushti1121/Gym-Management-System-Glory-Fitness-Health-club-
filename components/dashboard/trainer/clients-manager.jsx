'use client';
import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ClipboardList, Salad, Search, UserCheck, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth-context';
import {
  fetchTrainerMembers,
  getMemberAttendanceRecords,
  getMemberDietPlan,
  getMemberWorkoutPlan,
  saveMemberAttendance,
  saveMemberBodyInfo,
  saveMemberDietPlan,
  saveMemberWorkoutPlan,
} from '@/lib/member-data';
import { sendNotification } from '@/lib/dashboard-data';
import { getFirstError, validateRequired } from '@/lib/validation';

function createWorkoutDraft(member) {
  const plan = getMemberWorkoutPlan(member);
  const firstDay = plan.days?.[0];

  return {
    title: plan.title || '',
    goal: plan.goal || '',
    duration: plan.duration || '',
    day: firstDay?.day || 'Monday',
    focus: firstDay?.focus || '',
    durationMinutes: firstDay?.duration || '',
    calories: firstDay?.calories || '',
    exerciseOne: firstDay?.exercises?.[0]?.name || '',
    exerciseTwo: firstDay?.exercises?.[1]?.name || '',
    exerciseThree: firstDay?.exercises?.[2]?.name || '',
  };
}

function createDietDraft(member) {
  const plan = getMemberDietPlan(member);
  const breakfast = plan.meals?.[0];
  const lunch = plan.meals?.[1];
  const dinner = plan.meals?.[2];

  return {
    goal: plan.goal || '',
    calories: plan.calories || '',
    waterLitres: plan.waterLitres || '',
    breakfast: breakfast?.items?.join(', ') || '',
    lunch: lunch?.items?.join(', ') || '',
    dinner: dinner?.items?.join(', ') || '',
  };
}

function createBodyDraft(member) {
  const info = member.bodyInfo || {};
  return {
    heightCm: info.heightCm || '',
    weightKg: info.weightKg || '',
    age: info.age || '',
    gender: info.gender || '',
    goal: info.goal || '',
    progress: info.progress || '',
    notes: info.notes || '',
    bodyFat: info.bodyFat || '',
    chest: info.chest || '',
    waist: info.waist || '',
  };
}

function getTodayDateKey() {
  return new Date().toLocaleDateString('en-CA');
}

function createAttendanceDraft(member) {
  const records = getMemberAttendanceRecords(member);
  const today = getTodayDateKey();
  const todayRecord = records[today];

  return {
    date: today,
    status: todayRecord?.status || 'present',
    checkIn: todayRecord?.checkIn || '06:00',
    notes: todayRecord?.notes || '',
  };
}

export function TrainerClientsManager() {
  const { user, userProfile } = useAuth();
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageError, setPageError] = useState('');
  const [pageMessage, setPageMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [workoutForm, setWorkoutForm] = useState({
    title: '',
    goal: '',
    duration: '',
    day: 'Monday',
    focus: '',
    durationMinutes: '',
    calories: '',
    exerciseOne: '',
    exerciseTwo: '',
    exerciseThree: '',
  });
  const [dietForm, setDietForm] = useState({
    goal: '',
    calories: '',
    waterLitres: '',
    breakfast: '',
    lunch: '',
    dinner: '',
  });
  const [bodyForm, setBodyForm] = useState({
    heightCm: '',
    weightKg: '',
    age: '',
    gender: '',
    goal: '',
    progress: '',
    notes: '',
    bodyFat: '',
    chest: '',
    waist: '',
  });
  const [attendanceForm, setAttendanceForm] = useState({
    date: getTodayDateKey(),
    status: 'present',
    checkIn: '06:00',
    notes: '',
  });

  useEffect(() => {
    let active = true;

    async function loadMembers() {
      if (!user?.uid) return;

      try {
        const memberData = await fetchTrainerMembers(user.uid);
        if (!active) return;

        setMembers(memberData);

        const initialMemberId = selectedMemberId || memberData[0]?.id || '';
        setSelectedMemberId(initialMemberId);

        const initialMember =
          memberData.find((item) => item.id === initialMemberId) || memberData[0] || null;

        if (initialMember) {
          setWorkoutForm(createWorkoutDraft(initialMember));
          setDietForm(createDietDraft(initialMember));
          setBodyForm(createBodyDraft(initialMember));
          setAttendanceForm(createAttendanceDraft(initialMember));
        }
      } catch (error) {
        if (!active) return;
        console.error('Failed to load trainer members:', error);
        setPageError('We could not load your assigned members right now.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMembers();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const filteredMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          member.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.email?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [members, searchQuery]
  );

  const selectedMember =
    members.find((member) => member.id === selectedMemberId) || filteredMembers[0] || null;

  useEffect(() => {
    if (!selectedMember) return;

    setWorkoutForm(createWorkoutDraft(selectedMember));
    setDietForm(createDietDraft(selectedMember));
    setBodyForm(createBodyDraft(selectedMember));
    setAttendanceForm(createAttendanceDraft(selectedMember));
  }, [selectedMemberId, selectedMember]);

  async function notifyMember(title, message) {
    if (!selectedMember) return;

    await sendNotification({
      title,
      message,
      type: 'announcement',
      createdByUid: user?.uid || '',
      createdByRole: 'trainer',
      memberUid: selectedMember.uid || selectedMember.id,
      memberName: selectedMember.name || '',
    });
  }

  async function handleSaveWorkout() {
    setPageError('');
    setPageMessage('');

    if (!selectedMember || !userProfile?.uid) {
      setPageError('Select a member first.');
      return;
    }

    const firstError = getFirstError({
      title: validateRequired(workoutForm.title, 'Workout title'),
      goal: validateRequired(workoutForm.goal, 'Workout goal'),
      duration: validateRequired(workoutForm.duration, 'Workout duration'),
      focus: validateRequired(workoutForm.focus, 'Workout focus'),
      exerciseOne: validateRequired(workoutForm.exerciseOne, 'First exercise'),
    });

    if (firstError) {
      setPageError(firstError);
      return;
    }

    await saveMemberWorkoutPlan(
      selectedMember.id,
      {
        title: workoutForm.title.trim(),
        goal: workoutForm.goal.trim(),
        duration: workoutForm.duration.trim(),
        days: [
          {
            day: workoutForm.day,
            focus: workoutForm.focus.trim(),
            duration: workoutForm.durationMinutes.trim() || '60 min',
            calories: workoutForm.calories.trim() || '400',
            exercises: [workoutForm.exerciseOne, workoutForm.exerciseTwo, workoutForm.exerciseThree]
              .filter(Boolean)
              .map((name) => ({
                name: name.trim(),
                sets: '3',
                reps: '12',
                rest: '60s',
              })),
          },
        ],
      },
      { uid: userProfile.uid, name: userProfile.name }
    );

    await notifyMember(
      'Workout Plan Updated',
      `Your trainer updated your workout plan: ${workoutForm.title.trim()}.`
    );

    setPageMessage(`Workout plan saved for ${selectedMember.name}.`);
  }

  async function handleSaveDiet() {
    setPageError('');
    setPageMessage('');

    if (!selectedMember || !userProfile?.uid) {
      setPageError('Select a member first.');
      return;
    }

    const firstError = getFirstError({
      goal: validateRequired(dietForm.goal, 'Diet goal'),
      calories: validateRequired(dietForm.calories, 'Daily calories'),
      breakfast: validateRequired(dietForm.breakfast, 'Breakfast plan'),
      lunch: validateRequired(dietForm.lunch, 'Lunch plan'),
      dinner: validateRequired(dietForm.dinner, 'Dinner plan'),
    });

    if (firstError) {
      setPageError(firstError);
      return;
    }

    const parseItems = (value) =>
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    await saveMemberDietPlan(
      selectedMember.id,
      {
        goal: dietForm.goal.trim(),
        calories: dietForm.calories.trim(),
        waterLitres: dietForm.waterLitres.trim() || '4',
        meals: [
          {
            name: 'Breakfast',
            time: '7:00 AM',
            calories: '450',
            protein: '25',
            carbs: '50',
            fats: '15',
            items: parseItems(dietForm.breakfast),
          },
          {
            name: 'Lunch',
            time: '1:00 PM',
            calories: '650',
            protein: '40',
            carbs: '60',
            fats: '20',
            items: parseItems(dietForm.lunch),
          },
          {
            name: 'Dinner',
            time: '8:00 PM',
            calories: '550',
            protein: '35',
            carbs: '40',
            fats: '18',
            items: parseItems(dietForm.dinner),
          },
        ],
      },
      { uid: userProfile.uid, name: userProfile.name }
    );

    await notifyMember('Diet Plan Updated', 'Your trainer updated your diet plan.');

    setPageMessage(`Diet plan saved for ${selectedMember.name}.`);
  }

  async function handleSaveBodyInfo() {
    setPageError('');
    setPageMessage('');

    if (!selectedMember || !userProfile?.uid) {
      setPageError('Select a member first.');
      return;
    }

    const firstError = getFirstError({
      weightKg: validateRequired(bodyForm.weightKg, 'Weight'),
      goal: validateRequired(bodyForm.goal, 'Fitness goal'),
      progress: validateRequired(bodyForm.progress, 'Progress'),
    });

    if (firstError) {
      setPageError(firstError);
      return;
    }

    await saveMemberBodyInfo(
      selectedMember.id,
      {
        heightCm: bodyForm.heightCm.trim(),
        weightKg: bodyForm.weightKg.trim(),
        age: bodyForm.age.trim(),
        gender: bodyForm.gender,
        goal: bodyForm.goal.trim(),
        progress: bodyForm.progress.trim().replace(/%+$/, ''),
        notes: bodyForm.notes.trim(),
        bodyFat: bodyForm.bodyFat.trim(),
        chest: bodyForm.chest.trim(),
        waist: bodyForm.waist.trim(),
      },
      { uid: userProfile.uid, name: userProfile.name }
    );

    await notifyMember('Body Info Updated', 'Your trainer has updated your body progress and goals.');

    setPageMessage(`Body info updated for ${selectedMember.name}.`);
  }

  async function handleSaveAttendance() {
    setPageError('');
    setPageMessage('');

    if (!selectedMember || !userProfile?.uid) {
      setPageError('Select a member first.');
      return;
    }

    const today = getTodayDateKey();

    if (!attendanceForm.date) {
      setPageError('Attendance date is required.');
      return;
    }

    if (attendanceForm.date !== today) {
      if (new Date(attendanceForm.date) > new Date(today)) {
        setPageError('Cannot mark attendance for future dates.');
      } else {
        setPageError('Attendance can only be marked for today.');
      }
      return;
    }

    if (selectedMember.attendanceRecords?.[today]) {
      setPageError('Attendance already marked for today.');
      return;
    }

    await saveMemberAttendance(
      selectedMember.id,
      {
        date: today,
        status: attendanceForm.status,
        checkIn: attendanceForm.checkIn,
        notes: attendanceForm.notes.trim(),
      },
      { uid: userProfile.uid, name: userProfile.name }
    );

    await notifyMember(
      'Attendance Updated',
      `Your attendance for ${today} was marked as ${attendanceForm.status}.`
    );

    setPageMessage(`Attendance updated for ${selectedMember.name}.`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Assigned Members</h1>
        <p className="mt-1 text-muted-foreground">
          Update each member&apos;s workout plan, diet plan, and attendance from one place.
        </p>
      </div>

      {pageError && <p className="text-sm text-destructive">{pageError}</p>}
      {pageMessage && <p className="text-sm text-green-500">{pageMessage}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{members.length}</p>
              <p className="text-sm text-muted-foreground">Assigned Members</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-primary/10 p-3">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {members.filter((member) => member.workoutPlan).length}
              </p>
              <p className="text-sm text-muted-foreground">Workout Plans Set</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-primary/10 p-3">
              <Salad className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {members.filter((member) => member.dietPlan).length}
              </p>
              <p className="text-sm text-muted-foreground">Diet Plans Set</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>My Members</CardTitle>
            <CardDescription>Select an assigned member to manage their updates.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members..."
                className="pl-10 bg-secondary border-border"
              />
            </div>

            {loading && <p className="text-sm text-muted-foreground">Loading assigned members...</p>}

            {!loading && filteredMembers.length === 0 && (
              <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                No assigned members found.
              </div>
            )}

            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setSelectedMemberId(member.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selectedMember?.id === member.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-secondary/30 hover:border-primary/40'
                  }`}
                >
                  <p className="font-semibold">{member.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{member.email}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Plan: {member.plan || 'standard'} | Trainer assigned
                  </p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {!selectedMember && (
            <Card className="bg-card border-border">
              <CardContent className="p-8 text-center text-muted-foreground">
                Select a member to manage their records.
              </CardContent>
            </Card>
          )}

          {selectedMember && (
            <>
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>{selectedMember.name}</CardTitle>
                  <CardDescription>
                    {selectedMember.email} | Current trainer: {selectedMember.assignedTrainerName || 'Not assigned'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl bg-secondary/40 p-4">
                    <p className="text-sm text-muted-foreground">Membership</p>
                    <p className="mt-1 font-semibold capitalize">{selectedMember.plan || 'standard'}</p>
                  </div>
                  <div className="rounded-xl bg-secondary/40 p-4">
                    <p className="text-sm text-muted-foreground">Workout Plan</p>
                    <p className="mt-1 font-semibold">{selectedMember.workoutPlan?.title || 'Not set'}</p>
                  </div>
                  <div className="rounded-xl bg-secondary/40 p-4">
                    <p className="text-sm text-muted-foreground">Diet Plan</p>
                    <p className="mt-1 font-semibold">{selectedMember.dietPlan?.goal || 'Not set'}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Body Info & Goals</CardTitle>
                  <CardDescription>Update core member metrics, goal, and progress tracking.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      value={bodyForm.heightCm}
                      onChange={(e) => setBodyForm({ ...bodyForm, heightCm: e.target.value })}
                      placeholder="Height (cm)"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={bodyForm.weightKg}
                      onChange={(e) => setBodyForm({ ...bodyForm, weightKg: e.target.value })}
                      placeholder="Weight (kg)"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      value={bodyForm.age}
                      onChange={(e) => setBodyForm({ ...bodyForm, age: e.target.value })}
                      placeholder="Age"
                      className="bg-secondary border-border"
                    />
                    <select
                      value={bodyForm.gender}
                      onChange={(e) => setBodyForm({ ...bodyForm, gender: e.target.value })}
                      className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                    >
                      <option value="">Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      value={bodyForm.goal}
                      onChange={(e) => setBodyForm({ ...bodyForm, goal: e.target.value })}
                      placeholder="Fitness goal"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={bodyForm.progress}
                      onChange={(e) => setBodyForm({ ...bodyForm, progress: e.target.value })}
                      placeholder="Progress %"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Input
                      value={bodyForm.bodyFat}
                      onChange={(e) => setBodyForm({ ...bodyForm, bodyFat: e.target.value })}
                      placeholder="Body Fat %"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={bodyForm.chest}
                      onChange={(e) => setBodyForm({ ...bodyForm, chest: e.target.value })}
                      placeholder="Chest"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={bodyForm.waist}
                      onChange={(e) => setBodyForm({ ...bodyForm, waist: e.target.value })}
                      placeholder="Waist"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <Textarea
                    value={bodyForm.notes}
                    onChange={(e) => setBodyForm({ ...bodyForm, notes: e.target.value })}
                    placeholder="Progress notes"
                    className="bg-secondary border-border"
                    rows={4}
                  />
                  <Button onClick={handleSaveBodyInfo} className="w-full">
                    Save Body Info
                  </Button>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      Workout Plan
                    </CardTitle>
                    <CardDescription>Save a focused workout plan for this member.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      value={workoutForm.title}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, title: e.target.value })}
                      placeholder="Workout title"
                      className="bg-secondary border-border"
                    />
                    <Textarea
                      value={workoutForm.goal}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, goal: e.target.value })}
                      placeholder="Training goal"
                      className="min-h-[90px] bg-secondary border-border"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={workoutForm.duration}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, duration: e.target.value })}
                        placeholder="Program duration"
                        className="bg-secondary border-border"
                      />
                      <select
                        value={workoutForm.day}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, day: e.target.value })}
                        className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                      >
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                          <option key={day} value={day}>
                            {day}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={workoutForm.focus}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, focus: e.target.value })}
                        placeholder="Focus area"
                        className="bg-secondary border-border"
                      />
                      <Input
                        value={workoutForm.durationMinutes}
                        onChange={(e) =>
                          setWorkoutForm({ ...workoutForm, durationMinutes: e.target.value })
                        }
                        placeholder="Session duration"
                        className="bg-secondary border-border"
                      />
                    </div>
                    <Input
                      value={workoutForm.calories}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, calories: e.target.value })}
                      placeholder="Estimated calories"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={workoutForm.exerciseOne}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, exerciseOne: e.target.value })}
                      placeholder="Exercise 1"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={workoutForm.exerciseTwo}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, exerciseTwo: e.target.value })}
                      placeholder="Exercise 2"
                      className="bg-secondary border-border"
                    />
                    <Input
                      value={workoutForm.exerciseThree}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, exerciseThree: e.target.value })}
                      placeholder="Exercise 3"
                      className="bg-secondary border-border"
                    />
                    <Button onClick={handleSaveWorkout} className="w-full">
                      Save Workout Plan
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Salad className="h-5 w-5 text-primary" />
                      Diet Plan
                    </CardTitle>
                    <CardDescription>Save the member&apos;s latest meal guidance.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      value={dietForm.goal}
                      onChange={(e) => setDietForm({ ...dietForm, goal: e.target.value })}
                      placeholder="Nutrition goal"
                      className="min-h-[90px] bg-secondary border-border"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={dietForm.calories}
                        onChange={(e) => setDietForm({ ...dietForm, calories: e.target.value })}
                        placeholder="Daily calories"
                        className="bg-secondary border-border"
                      />
                      <Input
                        value={dietForm.waterLitres}
                        onChange={(e) => setDietForm({ ...dietForm, waterLitres: e.target.value })}
                        placeholder="Water litres"
                        className="bg-secondary border-border"
                      />
                    </div>
                    <Textarea
                      value={dietForm.breakfast}
                      onChange={(e) => setDietForm({ ...dietForm, breakfast: e.target.value })}
                      placeholder="Breakfast items separated by commas"
                      className="bg-secondary border-border"
                    />
                    <Textarea
                      value={dietForm.lunch}
                      onChange={(e) => setDietForm({ ...dietForm, lunch: e.target.value })}
                      placeholder="Lunch items separated by commas"
                      className="bg-secondary border-border"
                    />
                    <Textarea
                      value={dietForm.dinner}
                      onChange={(e) => setDietForm({ ...dietForm, dinner: e.target.value })}
                      placeholder="Dinner items separated by commas"
                      className="bg-secondary border-border"
                    />
                    <Button onClick={handleSaveDiet} className="w-full">
                      Save Diet Plan
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-primary" />
                    Attendance Update
                  </CardTitle>
                  <CardDescription>Mark attendance for this member and sync it to their dashboard.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Input
                      type="date"
                      value={attendanceForm.date}
                      readOnly
                      disabled
                      className="bg-secondary border-border"
                    />
                    <select
                      value={attendanceForm.status}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                      className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="holiday">Holiday</option>
                    </select>
                    <Input
                      type="time"
                      value={attendanceForm.checkIn}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, checkIn: e.target.value })}
                      className="bg-secondary border-border"
                    />
                  </div>
                  <Textarea
                    value={attendanceForm.notes}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
                    placeholder="Attendance notes"
                    className="bg-secondary border-border"
                  />
                  <Button onClick={handleSaveAttendance} className="w-full md:w-auto">
                    <UserCheck className="mr-2 h-4 w-4" />
                    Update Attendance
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
