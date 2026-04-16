'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { fetchNotificationsForUser } from '@/lib/dashboard-data'
import { Bell, LogOut, Megaphone, ShieldAlert, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MemberDashboard } from '@/components/dashboard/member/member-dashboard'
import { TrainerDashboard } from '@/components/dashboard/trainer/trainer-dashboard'
import { AdminDashboard } from '@/components/dashboard/admin/admin-dashboard'

function formatDate(value) {
  if (!value) return ''
  if (typeof value.toDate === 'function') return value.toDate().toLocaleDateString()
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000).toLocaleDateString()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString()
}

export default function DashboardPage() {
  const { userProfile, signOut } = useAuth()
  const [notifications, setNotifications] = useState([])
  const router = useRouter()

  useEffect(() => {
    if (!userProfile) return

    if (userProfile.role === 'member' || userProfile.role === 'pending') {
      fetchNotifications()
    }
  }, [userProfile])

  async function fetchNotifications() {
    try {
      const items = await fetchNotificationsForUser(userProfile.uid, 'member')
      setNotifications(items.slice(0, 1))
    } catch (error) {
      console.error('Unable to load notifications:', error)
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push('/login')
  }

  const motivationalQuotes = [
    'The only bad workout is the one that didn’t happen.',
    'Progress is progress, no matter how small.',
    'Strong body, strong mind — keep showing up.',
    'Every workout is one step closer to your goal.',
    'Consistency beats perfection. Keep going.',
  ];

  const motivationQuote = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const index = todayKey
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0) % motivationalQuotes.length;
    return motivationalQuotes[index];
  }, []);

  if (!userProfile) {
    return null
  }

  if (userProfile.role === 'pending') {
    const isRejected = userProfile.requestStatus === 'rejected'
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold text-orange-500">
            {isRejected ? 'Request Declined' : 'Request Pending'}
          </h1>
          <p className="text-gray-300 mt-4 max-w-2xl">
            {isRejected
              ? 'Your membership request was declined. Please update your details and try again or contact support for assistance.'
              : 'Thank you for requesting membership at Glory Fitness. Your account is currently awaiting admin approval.'}
          </p>

          <Card className="mt-8 bg-gray-900 border border-gray-800">
            <CardHeader>
              <CardTitle>{isRejected ? 'Membership Not Approved' : 'Approval In Progress'}</CardTitle>
              <CardDescription>
                {isRejected
                  ? 'An admin has reviewed your request and chosen not to approve it at this time.'
                  : 'An admin will review your request. You will get an email and notification once your account is approved.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-400">
                {isRejected
                  ? 'You may logout and submit a new application with corrected information.'
                  : 'If this was a mistake, feel free to logout and sign up again with correct details.'}
              </p>
              <Button onClick={handleLogout}>Logout</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (userProfile.role === 'admin') {
    return <AdminDashboard />
  }

  if (userProfile.role === 'trainer') {
    return <TrainerDashboard />
  }

  const getBadgeClass = (type) => {
    switch (type) {
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-500'
      case 'holiday':
        return 'bg-blue-500/10 text-blue-400'
      case 'announcement':
        return 'bg-orange-500/10 text-orange-500'
      default:
        return 'bg-primary/10 text-primary'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {userProfile?.name?.split(' ')[0] || 'Member'}!</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your fitness journey</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" />
            Daily Motivation
          </CardTitle>
          <CardDescription>Ready to power your next gym session?</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-semibold">“{motivationQuote}”</p>
          <p className="text-sm text-muted-foreground mt-3">This card appears each time you visit your dashboard to keep your energy high.</p>
        </CardContent>
      </Card>

      <section id="announcements" className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Bell className="w-4 h-4" />
          Updates
        </div>

        {notifications.length > 0 ? (
          <div className="grid gap-4">
            {notifications.map((notification) => (
              <Card key={notification.id} className="bg-card border-border">
                <CardHeader>
                  <CardTitle>{notification.title || 'Update'}</CardTitle>
                  <CardDescription>{formatDate(notification.createdAt)}</CardDescription>
                </CardHeader>
                <CardContent className="whitespace-pre-wrap text-sm text-muted-foreground">
                  <div className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getBadgeClass(notification.type)}`}>
                    {notification.type || 'info'}
                  </div>
                  <p className="mt-3">{notification.message || 'No details provided.'}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border">
            <CardContent className="text-sm text-muted-foreground">No updates available yet.</CardContent>
          </Card>
        )}
      </section>

      <MemberDashboard />
    </div>
  )
}
