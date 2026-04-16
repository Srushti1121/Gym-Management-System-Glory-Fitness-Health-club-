'use client';

import { useEffect, useState } from 'react';
import { Bell, CalendarDays, Megaphone, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { fetchNotificationsForUser } from '@/lib/dashboard-data';

const typeIconMap = {
  info: Bell,
  warning: ShieldAlert,
  holiday: CalendarDays,
  announcement: Megaphone,
};

const typeStyles = {
  info: 'bg-primary/10 text-primary',
  warning: 'bg-yellow-500/10 text-yellow-500',
  holiday: 'bg-blue-500/10 text-blue-400',
  announcement: 'bg-orange-500/10 text-orange-400',
};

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

export default function NotificationsPage() {
  const { user, userProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      if (!user?.uid) {
        if (active) setLoading(false);
        return;
      }

      try {
        const role = userProfile?.role || 'member';
        const data = await fetchNotificationsForUser(user.uid, role);
        if (active) setNotifications(data);
      } catch (loadError) {
        if (active) {
          console.error('Failed to load notifications:', loadError);
          setError('We could not load notifications right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNotifications();

    return () => {
      active = false;
    };
  }, [user?.uid, userProfile?.role]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="text-muted-foreground mt-1">
          Holiday announcements, gym alerts, and membership reminders appear here.
        </p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Your Latest Updates</CardTitle>
        <CardDescription>
          Messages from the admin and your trainer will show up automatically.
        </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {loading && <p className="text-sm text-muted-foreground">Loading notifications...</p>}

          {!loading && notifications.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
              No notifications yet.
            </div>
          )}

          {notifications.map((notification) => {
            const Icon = typeIconMap[notification.type] || Bell;
            const badgeClass = typeStyles[notification.type] || typeStyles.info;

            return (
              <div key={notification.id} className="rounded-xl border border-border bg-secondary/35 p-4">
                <div className="flex items-start gap-4">
                  <div className={`mt-1 rounded-lg p-2 ${badgeClass}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{notification.title}</h3>
                        <p className="text-xs text-muted-foreground">{formatDate(notification.createdAt)}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${badgeClass}`}>
                        {notification.type || 'info'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{notification.message}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
