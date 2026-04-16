'use client';
import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { fetchMemberProfile, getMemberAttendanceRecords } from '@/lib/member-data';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AttendancePage() {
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
        console.error('Failed to load member attendance profile:', error);
        setLoadError('Live attendance updates could not be loaded right now.');
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.uid, userProfile]);

  const today = new Date();
  const attendanceMap = getMemberAttendanceRecords(memberProfile);

  const attendanceData = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, index) => {
      const dayNumber = index + 1;
      const date = new Date(year, month, dayNumber);
      const dateKey = date.toISOString().slice(0, 10);
      const record = attendanceMap[dateKey];

      return {
        date,
        day: dayNumber,
        status: record?.status || 'upcoming',
        checkIn: record?.checkIn || null,
        notes: record?.notes || '',
      };
    });
  }, [attendanceMap, today]);

  const presentDays = attendanceData.filter((day) => day.status === 'present').length;
  const absentDays = attendanceData.filter((day) => day.status === 'absent').length;
  const totalWorkingDays = attendanceData.filter((day) =>
    ['present', 'absent', 'holiday'].includes(day.status)
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Trainer-marked attendance and gym visit updates
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{presentDays}</p>
                <p className="text-sm text-muted-foreground">Days Present</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
                <XCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{absentDays}</p>
                <p className="text-sm text-muted-foreground">Days Absent</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                <Calendar className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalWorkingDays}</p>
                <p className="text-sm text-muted-foreground">Updated Days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {totalWorkingDays > 0 ? Math.round((presentDays / totalWorkingDays) * 100) : 0}%
                </p>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>
            {monthNames[today.getMonth()]} {today.getFullYear()}
          </CardTitle>
          <CardDescription>Your attendance calendar for this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-2 grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="py-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: new Date(today.getFullYear(), today.getMonth(), 1).getDay() }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}

            {attendanceData.map((day, index) => {
              const isToday = day.date.toDateString() === today.toDateString();
              const className =
                day.status === 'present'
                  ? 'bg-primary/20 text-primary'
                  : day.status === 'absent'
                    ? 'bg-destructive/20 text-destructive'
                    : day.status === 'holiday'
                      ? 'bg-secondary text-muted-foreground'
                      : 'bg-secondary/50 text-muted-foreground';

              return (
                <div
                  key={index}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm ${className} ${isToday ? 'ring-2 ring-primary' : ''}`}
                >
                  <span className="font-medium">{day.day}</span>
                  {day.status === 'present' && <CheckCircle2 className="mt-0.5 h-3 w-3" />}
                  {day.status === 'absent' && <XCircle className="mt-0.5 h-3 w-3" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Recent Updates</CardTitle>
          <CardDescription>Your latest trainer-marked attendance entries</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {attendanceData
            .filter((day) => ['present', 'absent', 'holiday'].includes(day.status))
            .slice(-5)
            .reverse()
            .map((day, index) => (
              <div key={index} className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {day.date.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Status: {day.status}
                      {day.checkIn ? ` | Check-in: ${day.checkIn}` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-sm capitalize text-primary">{day.status}</span>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
