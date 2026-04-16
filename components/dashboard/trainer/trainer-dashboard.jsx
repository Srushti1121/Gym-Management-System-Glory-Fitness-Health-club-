'use client';
import { useEffect, useState } from 'react';
import { Users, Calendar, ClipboardList, TrendingUp, Clock, CheckCircle2, Megaphone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { sendBulkNotifications, fetchNotificationsForUser } from '@/lib/dashboard-data';
import { fetchTrainerMembers } from '@/lib/member-data';
import { getFirstError, validateRequired } from '@/lib/validation';
const sessionTimes = [
    '6:00 AM', '7:30 AM', '9:00 AM', '10:30 AM', '12:00 PM', '2:00 PM', '3:30 PM', '5:00 PM', '6:30 PM', '8:00 PM',
];
export function TrainerDashboard() {
    const { user, userProfile } = useAuth();
    const [clients, setClients] = useState([]);
    const [noticeTitle, setNoticeTitle] = useState('');
    const [noticeMessage, setNoticeMessage] = useState('');
    const [alertError, setAlertError] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [loadError, setLoadError] = useState('');
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        let active = true;
        async function loadClients() {
            if (!userProfile?.uid) return;
            try {
                const clientData = await fetchTrainerMembers(userProfile.uid);
                if (active) {
                    setClients(clientData);
                    setLoadError('');
                }
            } catch (error) {
                if (!active) return;
                console.error('Failed to load trainer dashboard members:', error);
                setLoadError('Assigned members could not be loaded right now.');
                setClients([]);
            }
        }
        loadClients();
        return () => {
            active = false;
        };
    }, [userProfile?.uid]);

    useEffect(() => {
        let active = true;

        async function loadNotifications() {
            if (!user?.uid) return;
            try {
                const data = await fetchNotificationsForUser(user.uid, 'trainer');
                if (active) setNotifications(data.slice(0, 3));
            } catch (error) {
                console.error('Failed to load trainer notifications:', error);
            }
        }

        loadNotifications();
        return () => {
            active = false;
        };
    }, [user?.uid]);

    const trainerSessions = clients.map((client, index) => ({
        id: client.id,
        day: index % 7,
        time: sessionTimes[index % sessionTimes.length],
        client: client.name,
        type: client.workoutPlan?.title || 'Personal Training',
        status: index < 2 ? 'completed' : 'upcoming',
        duration: client.workoutPlan?.days?.[0]?.duration || '60 min',
    }));

    const todaySessions = trainerSessions.filter((session) => session.day === new Date().getDay());
    const completedToday = todaySessions.filter((session) => session.status === 'completed').length;


    function toDate(value) {
        if (!value) {
            return null;
        }
        if (typeof value.toDate === 'function') {
            return value.toDate();
        }
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    function getLastSessionLabel(member) {
        const attendanceDates = member.attendanceRecords ? Object.keys(member.attendanceRecords) : [];
        const latestAttendanceDate = attendanceDates
            .map((dateString) => new Date(dateString))
            .filter((date) => !Number.isNaN(date.getTime()))
            .sort((left, right) => right - left)[0];

        if (latestAttendanceDate) {
            return latestAttendanceDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
            });
        }

        const lastUpdated = toDate(member.workoutPlan?.updatedAt) || toDate(member.updatedAt);
        if (lastUpdated) {
            return lastUpdated.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
            });
        }

        return 'Recently';
    }

    const stats = [
        {
            title: 'Assigned Members',
            value: String(clients.length),
            icon: Users,
            trend: 'Members linked to you',
        },
        {
            title: 'Sessions Today',
            value: String(todaySessions.length),
            icon: Calendar,
            trend: `${completedToday} completed`,
        },
        {
            title: 'Workout Plans',
            value: String(clients.filter((member) => member.workoutPlan).length),
            icon: ClipboardList,
            trend: 'Active plans',
        },
        {
            title: 'Notifications',
            value: String(notifications.length),
            icon: Megaphone,
            trend: 'Latest from admin/trainer',
        },
    ];

    const recentClients = clients.slice(0, 5).map((client) => ({
        name: client.name,
        plan: client.plan || 'standard',
        lastSession: getLastSessionLabel(client),
    }));

    async function sendTrainerAlert() {
        setAlertError('');
        setAlertMessage('');

        const firstError = getFirstError({
            title: validateRequired(noticeTitle, 'Alert title'),
            message: validateRequired(noticeMessage, 'Alert message'),
        });

        if (firstError) {
            setAlertError(firstError);
            return;
        }

        await sendBulkNotifications({
            members: clients,
            title: noticeTitle.trim(),
            message: noticeMessage.trim(),
            type: 'announcement',
            createdByUid: user?.uid || '',
            createdByRole: 'trainer',
        });

        setNoticeTitle('');
        setNoticeMessage('');
        setAlertMessage('Alert sent to your assigned members.');
    }

    return (<div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, {userProfile?.name?.split(' ')[0] || 'Trainer'}!
        </h1>
        <p className="text-muted-foreground mt-1">
          {"Here's your training overview for today"}
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (<Card key={index} className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary"/>
                </div>
              </div>
              <p className="text-xs text-primary mt-3">{stat.trend}</p>
            </CardContent>
          </Card>))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Sessions */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary"/>
              {"Today's Sessions"}
            </CardTitle>
            <CardDescription>Your scheduled training sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaySessions.map((session, index) => (<div key={index} className={`flex items-center justify-between p-4 rounded-lg ${session.status === 'completed' ? 'bg-secondary/50' : 'bg-primary/10 border border-primary/20'}`}>
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[60px]">
                      <p className="text-sm font-medium">{session.time}</p>
                      <p className="text-xs text-muted-foreground">{session.duration}</p>
                    </div>
                    <div>
                      <p className="font-medium">{session.client}</p>
                      <p className="text-sm text-muted-foreground">{session.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {session.status === 'completed' ? (<span className="flex items-center gap-1 text-sm text-primary">
                        <CheckCircle2 className="w-4 h-4"/>
                        Done
                      </span>) : (<span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4"/>
                        Upcoming
                      </span>)}
                  </div>
                </div>))}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link href="/dashboard/schedule">View Full Schedule</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Client Overview */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary"/>
              Client Overview
            </CardTitle>
            <CardDescription>Track your clients{"'"} latest activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentClients.map((client, index) => (<div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                    {client.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium truncate">{client.name}</p>
                      <span className="text-xs text-muted-foreground">{client.lastSession}</span>
                    </div>
                  </div>
                </div>))}
            </div>
            <Button className="w-full mt-4" asChild>
              <Link href="/dashboard/clients">Manage All Clients</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary"/>
            Latest Notifications
          </CardTitle>
          <CardDescription>Messages sent to you by admin or your assigned members.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {notifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
              No notifications yet.
            </div>
          ) : (
            notifications.map((notification) => (
              <div key={notification.id} className="rounded-xl border border-border bg-secondary/35 p-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1 rounded-lg p-2 bg-orange-500/10 text-orange-500">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{notification.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {notification.createdAt?.toDate
                            ? notification.createdAt.toDate().toLocaleDateString()
                            : notification.createdAt?.seconds
                            ? new Date(notification.createdAt.seconds * 1000).toLocaleDateString()
                            : new Date(notification.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="rounded-full bg-orange-500/10 px-2 py-1 text-xs text-orange-500">
                        {notification.type || 'info'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{notification.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary"/>
            Send Alert To Your Members
          </CardTitle>
          <CardDescription>
            Example: Tomorrow is holiday and the gym will remain closed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {alertError && <p className="text-sm text-destructive">{alertError}</p>}
          {alertMessage && <p className="text-sm text-green-500">{alertMessage}</p>}
          <input
            value={noticeTitle}
            onChange={(e) => setNoticeTitle(e.target.value)}
            placeholder="Alert title"
            className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
          />
          <textarea
            value={noticeMessage}
            onChange={(e) => setNoticeMessage(e.target.value)}
            rows={4}
            placeholder="Write the message that should appear in member notifications."
            className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
          />
          <Button onClick={sendTrainerAlert}>Send Alert</Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
            { icon: ClipboardList, label: 'Create Workout Plan', href: '/dashboard/clients' },
            { icon: Users, label: 'View All Clients', href: '/dashboard/clients' },
            { icon: Calendar, label: 'Manage Schedule', href: '/dashboard/schedule' },
            { icon: TrendingUp, label: 'Track Progress', href: '/dashboard/clients' },
        ].map((action, index) => (<Button key={index} variant="outline" className="h-auto py-6 flex flex-col gap-2 hover:bg-primary/10 hover:border-primary/50" asChild>
                <Link href={action.href}>
                  <action.icon className="w-6 h-6 text-primary"/>
                  <span className="text-sm">{action.label}</span>
                </Link>
              </Button>))}
          </div>
        </CardContent>
      </Card>
    </div>);
}
