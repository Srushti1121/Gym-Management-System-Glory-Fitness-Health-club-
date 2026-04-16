'use client'
import { useEffect, useMemo, useState } from 'react'
import { TrendingUp, Users, DollarSign, Calendar, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { fetchAllEnquiries, fetchUsersByRole } from '@/lib/dashboard-data'

const planPrice = {
  basic: 1499,
  standard: 2999,
  premium: 4999,
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function parseTimestamp(value) {
  if (!value) return null
  if (typeof value.toDate === 'function') return value.toDate()
  if (value.seconds) return new Date(value.seconds * 1000)
  return new Date(value)
}

function monthLabel(date) {
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export default function ReportsPage() {
  const [members, setMembers] = useState([])
  const [trainers, setTrainers] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        const [memberData, trainerData, enquiryData] = await Promise.all([
          fetchUsersByRole('member'),
          fetchUsersByRole('trainer'),
          fetchAllEnquiries(),
        ])
        if (!active) return
        setMembers(memberData)
        setTrainers(trainerData)
        setEnquiries(enquiryData)
      } catch (err) {
        console.error('Failed to load report data:', err)
        if (active) setError('Unable to load report data. Please refresh.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [])

  const totalRevenue = useMemo(
    () => members.reduce((sum, member) => sum + (planPrice[member.plan] || 0), 0),
    [members]
  )

  const totalMembers = members.length

  const newMembersLast30 = useMemo(() => {
    const now = Date.now()
    return members.filter((member) => {
      const created = parseTimestamp(member.createdAt)
      return created && now - created.getTime() <= 30 * 24 * 60 * 60 * 1000
    }).length
  }, [members])

  const avgRevenuePerMember = totalMembers > 0 ? totalRevenue / totalMembers : 0

  const monthBuckets = useMemo(() => {
    const buckets = {}
    members.forEach((member) => {
      const created = parseTimestamp(member.createdAt)
      if (!created) return
      const label = monthLabel(created)
      buckets[label] = (buckets[label] || 0) + (planPrice[member.plan] || 0)
    })
    const sorted = Object.entries(buckets)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => {
        const [aMonth, aYear] = a.month.split(' ')
        const [bMonth, bYear] = b.month.split(' ')
        return new Date(`${aMonth} 1, ${aYear}`) - new Date(`${bMonth} 1, ${bYear}`)
      })
    return sorted.slice(-4)
  }, [members])

  const planDistribution = useMemo(() => {
    const counts = { basic: 0, standard: 0, premium: 0 }
    members.forEach((member) => {
      if (member.plan && counts[member.plan] !== undefined) {
        counts[member.plan] += 1
      }
    })

    const total = counts.basic + counts.standard + counts.premium || 1
    return [
      { plan: 'Basic', members: counts.basic, percentage: Math.round((counts.basic / total) * 100), revenue: counts.basic * planPrice.basic },
      { plan: 'Standard', members: counts.standard, percentage: Math.round((counts.standard / total) * 100), revenue: counts.standard * planPrice.standard },
      { plan: 'Premium', members: counts.premium, percentage: Math.round((counts.premium / total) * 100), revenue: counts.premium * planPrice.premium },
    ]
  }, [members])

  const topTrainers = useMemo(() => {
    const counts = trainers.map((trainer) => ({
      ...trainer,
      assignedMembers: members.filter((member) => member.assignedTrainerId === trainer.id).length,
      sessions: members.filter((member) => member.assignedTrainerId === trainer.id).length * 2,
      rating: trainer.rating || 4.5,
    }))
    return counts
      .sort((a, b) => b.assignedMembers - a.assignedMembers)
      .slice(0, 4)
  }, [members, trainers])

  const recentActivity = useMemo(() => {
    const memberActivities = members
      .map((member) => ({
        type: 'new_member',
        description: `${member.name || member.email} joined ${member.plan || 'Basic'} plan`,
        time: parseTimestamp(member.createdAt) || new Date(),
      }))
    const enquiryActivities = enquiries
      .map((enquiry) => ({
        type: 'enquiry',
        description: `New enquiry from ${enquiry.name || enquiry.email}`,
        time: parseTimestamp(enquiry.createdAt) || new Date(),
      }))
    return [...memberActivities, ...enquiryActivities]
      .sort((a, b) => b.time - a.time)
      .slice(0, 5)
      .map((activity) => ({
        ...activity,
        time: activity.time.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' }),
      }))
  }, [enquiries, members])

  const previousRevenue = monthBuckets.length > 1 ? monthBuckets[monthBuckets.length - 2]?.revenue || 0 : 0
  const currentRevenue = monthBuckets.length > 0 ? monthBuckets[monthBuckets.length - 1]?.revenue || 0 : 0
  const revenueChange = previousRevenue > 0 ? (((currentRevenue - previousRevenue) / previousRevenue) * 100).toFixed(1) : '0.0'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Overview of gym performance and metrics</p>
          {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        </div>
        <Button variant="outline" className="gap-2"> 
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-green-500">+{revenueChange}%</span>
              <span className="text-xs text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold mt-1">{totalMembers}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-green-500">+{newMembersLast30}</span>
              <span className="text-xs text-muted-foreground">new in 30 days</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">New Members</p>
                <p className="text-2xl font-bold mt-1">{newMembersLast30}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-green-500">Active growth</span>
              <span className="text-xs text-muted-foreground">this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Revenue/Member</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(avgRevenuePerMember)}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-yellow-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-green-500">Performance</span>
              <span className="text-xs text-muted-foreground">per member</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Monthly revenue overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthBuckets.length === 0 ? (
                <p className="text-sm text-muted-foreground">No revenue trend data yet.</p>
              ) : (
                monthBuckets.map((month, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <span className="w-16 text-sm font-medium">{month.month}</span>
                    <div className="flex-1 h-8 bg-secondary rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-primary flex items-center justify-end px-3"
                        style={{
                          width: `${Math.min(
                            100,
                            (month.revenue / Math.max(1, Math.max(...monthBuckets.map((item) => item.revenue)))) * 100
                          )}%`,
                        }}
                      >
                        <span className="text-xs font-medium text-primary-foreground">{formatCurrency(month.revenue)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Plan Distribution</CardTitle>
            <CardDescription>Members by subscription type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {planDistribution.map((plan, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{plan.plan}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{plan.members} members</span>
                      <span className="text-sm font-medium text-primary">{formatCurrency(plan.revenue)}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${index === 0 ? 'bg-secondary' : index === 1 ? 'bg-primary' : 'bg-primary/60'}`} style={{ width: `${plan.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Top Trainers</CardTitle>
            <CardDescription>Performance this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topTrainers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No trainers data available.</p>
              ) : (
                topTrainers.map((trainer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                        {trainer.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{trainer.name}</p>
                        <p className="text-xs text-muted-foreground">{trainer.assignedMembers} members</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{trainer.assignedMembers} assigned</p>
                      <p className="text-xs text-yellow-500">★ {trainer.rating?.toFixed(1)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest events and actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent activity.</p>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50">
                    <div className={`w-2 h-2 rounded-full ${activity.type === 'new_member' ? 'bg-green-500' : activity.type === 'enquiry' ? 'bg-blue-500' : 'bg-primary'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
