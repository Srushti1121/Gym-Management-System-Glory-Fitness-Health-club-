'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Plus, Clock, User } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { fetchTrainerMembers, saveMemberSchedule } from '@/lib/member-data'

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const timeSlots = [
  '6:00 AM',
  '7:00 AM',
  '8:00 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
]

const formatDateKey = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toISOString().slice(0, 10)
}

const getDayName = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return weekDays[date.getDay()]
}

export default function SchedulePage() {
  const { userProfile } = useAuth()
  const [assignedMembers, setAssignedMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [scheduleForm, setScheduleForm] = useState({
    memberId: '',
    date: '',
    time: timeSlots[0],
    activity: '',
  })
  const [currentWeek, setCurrentWeek] = useState(new Date())

  useEffect(() => {
    let active = true

    async function loadMembers() {
      if (!userProfile?.uid || userProfile.role !== 'trainer') {
        setLoading(false)
        return
      }

      try {
        const members = await fetchTrainerMembers(userProfile.uid)
        if (!active) return
        setAssignedMembers(members)
        if (!scheduleForm.memberId && members.length > 0) {
          setScheduleForm((prev) => ({ ...prev, memberId: members[0].id }))
        }
        setError('')
      } catch (err) {
        console.error('Unable to load schedule data:', err)
        if (!active) return
        setError('Could not load your schedule right now.')
      } finally {
        if (!active) return
        setLoading(false)
      }
    }

    loadMembers()

    return () => {
      active = false
    }
  }, [userProfile])

  const router = useRouter()
  const today = new Date()
  const isToday = (date) => date && new Date(date).toDateString() === today.toDateString()

  const scheduleEntries = useMemo(() => {
    if (!userProfile) return []

    const buildEntry = (dateKey, record, member) => ({
      id: `${member?.id || 'member'}-${dateKey}`,
      date: dateKey,
      day: record.day || getDayName(dateKey),
      time: record.time || 'TBD',
      activity: record.activity || 'Training Session',
      trainer: record.trainerName || userProfile.name || 'Trainer',
      memberName: member?.name || userProfile.name,
      memberId: member?.id || userProfile.id,
    })

    if (userProfile.role === 'trainer') {
      return assignedMembers.flatMap((member) => {
        const records = member.scheduleRecords || {}
        return Object.entries(records).map(([dateKey, record]) => buildEntry(dateKey, record, member))
      }).sort((a, b) => a.date.localeCompare(b.date))
    }

    const profileRecords = userProfile.scheduleRecords || {}
    return Object.entries(profileRecords)
      .map(([dateKey, record]) => buildEntry(dateKey, record, userProfile))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [assignedMembers, userProfile])

  const weekStart = useMemo(() => {
    const d = new Date(currentWeek)
    const diff = d.getDate() - d.getDay()
    return new Date(d.setDate(diff))
  }, [currentWeek])

  const weekDates = useMemo(
    () => [...Array(7)].map((_, i) => {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      return date
    }),
    [weekStart]
  )

  const getSessionsForDay = (dayIndex) => scheduleEntries.filter((session) => new Date(session.date).getDay() === dayIndex)

  const todaySessions = getSessionsForDay(today.getDay())

  const upcomingSchedule = scheduleEntries.filter((session) => session.date >= formatDateKey(today.toISOString())).slice(0, 3)

  const handleScheduleSave = async () => {
    setFormError('')
    setFormSuccess('')

    if (!scheduleForm.memberId) {
      setFormError('Please select a member.')
      return
    }
    if (!scheduleForm.date) {
      setFormError('Please choose a date.')
      return
    }
    if (!scheduleForm.activity.trim()) {
      setFormError('Please describe the session activity.')
      return
    }

    const dateKey = formatDateKey(scheduleForm.date)
    const member = assignedMembers.find((item) => item.id === scheduleForm.memberId)
    if (!member) {
      setFormError('Selected member is not available.')
      return
    }

    if (member.scheduleRecords?.[dateKey]) {
      setFormError('This member already has a schedule entry on that date.')
      return
    }

    try {
      await saveMemberSchedule(
        member.id,
        {
          date: dateKey,
          day: getDayName(dateKey),
          time: scheduleForm.time,
          activity: scheduleForm.activity.trim(),
          trainerName: userProfile.name || 'Trainer',
          trainerId: userProfile.uid,
        },
        { uid: userProfile.uid, name: userProfile.name }
      )
      setFormSuccess('Schedule saved successfully.')
      setScheduleForm((prev) => ({ ...prev, activity: '' }))
      const refreshed = await fetchTrainerMembers(userProfile.uid)
      setAssignedMembers(refreshed)
    } catch (err) {
      console.error('Failed to save schedule:', err)
      setFormError('Unable to save the schedule right now.')
    }
  }

  if (!userProfile) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Schedule</h1>
          <p className="text-muted-foreground mt-1">{userProfile.role === 'trainer' ? 'Manage training sessions for your members.' : 'View your assigned schedule.'}</p>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-border bg-secondary p-6 text-sm text-muted-foreground">Loading schedule…</div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500 bg-red-500/10 p-6 text-sm text-red-300">{error}</div>
      )}

      {userProfile.role === 'trainer' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Add Schedule Entry</CardTitle>
                <CardDescription>Select a member, date, and time for the session.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {formError && <div className="rounded-lg border border-red-500 bg-red-500/10 p-4 text-sm text-red-300">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-green-500 bg-green-500/10 p-4 text-sm text-green-300">{formSuccess}</div>}
            <div className="grid gap-4 lg:grid-cols-4">
              <label className="space-y-2">
                <span className="text-sm font-medium">Member</span>
                <select
                  value={scheduleForm.memberId}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, memberId: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                >
                  <option value="">Select member</option>
                  {assignedMembers.map((member) => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Date</span>
                <input
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, date: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Time</span>
                <select
                  value={scheduleForm.time}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, time: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                >
                  {timeSlots.map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Activity</span>
                <input
                  type="text"
                  value={scheduleForm.activity}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, activity: e.target.value }))}
                  placeholder="e.g. Push day training"
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                />
              </label>
            </div>
            <Button onClick={handleScheduleSave}>Save Schedule</Button>
          </CardContent>
        </Card>
      )}

      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>{weekStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  const prev = new Date(currentWeek)
                  prev.setDate(prev.getDate() - 7)
                  setCurrentWeek(prev)
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={() => setCurrentWeek(new Date())}>
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  const next = new Date(currentWeek)
                  next.setDate(next.getDate() + 7)
                  setCurrentWeek(next)
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {weekDates.map((date, index) => (
              <div key={index} className={`text-center p-2 rounded-lg ${isToday(date) ? 'bg-primary text-primary-foreground' : 'bg-secondary/50'}`}>
                <p className="text-xs font-medium">{weekDays[index].slice(0, 3)}</p>
                <p className="text-lg font-bold">{date.getDate()}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {weekDates.map((_, dayIndex) => (
              <div key={dayIndex} className="space-y-2 min-h-[300px]">
                {getSessionsForDay(dayIndex).length > 0 ? (
                  getSessionsForDay(dayIndex).map((session) => (
                    <div key={session.id} className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-xs hover:bg-primary/20 transition-colors">
                      <p className="font-medium text-primary">{session.time}</p>
                      <p className="font-medium truncate">{session.activity}</p>
                      <p className="text-muted-foreground">{session.memberName}</p>
                      {userProfile.role === 'trainer' ? <p className="text-muted-foreground">{session.day}</p> : null}
                    </div>
                  ))
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No sessions</div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            {"Today's Schedule"}
          </CardTitle>
          <CardDescription>Detailed view of sessions for today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {todaySessions.length > 0 ? (
              todaySessions.map((session, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{session.activity}</p>
                      <p className="text-sm text-muted-foreground">{session.memberName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{session.time}</p>
                    <p className="text-sm text-muted-foreground">{session.day}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No sessions scheduled for today</p>
            )}
          </div>
        </CardContent>
      </Card>

      {userProfile.role === 'member' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Upcoming Schedule
            </CardTitle>
            <CardDescription>Schedule assigned by your coach</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingSchedule.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming schedule found.</p>
            ) : (
              <div className="space-y-3">
                {upcomingSchedule.map((session) => (
                  <div key={session.id} className="rounded-xl border border-border bg-secondary/50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium">{session.activity}</p>
                        <p className="text-sm text-muted-foreground">{session.trainer}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{session.day}</p>
                        <p className="text-sm text-muted-foreground">{session.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
