'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore'
import { Bell, CreditCard, DollarSign, MessageSquare, UserCheck, Users } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { db } from '@/lib/firebase'
import { approvePendingMemberRequest, fetchPendingMemberRequests, fetchUsersByRole, rejectPendingMemberRequest, sendNotification } from '@/lib/dashboard-data'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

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

function formatDate(value) {
  if (!value) return 'Unknown'
  const date = value.toDate ? value.toDate() : new Date(value.seconds ? value.seconds * 1000 : value)
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function displayName(member) {
  return member.name ? member.name : member.email
}

export function AdminDashboard() {
  const { userProfile } = useAuth()
  const [members, setMembers] = useState([])
  const [trainers, setTrainers] = useState([])
  const [pendingRequests, setPendingRequests] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [pageMessage, setPageMessage] = useState('')
  const [pageError, setPageError] = useState('')
  const [processingRequestId, setProcessingRequestId] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userProfile) return

    const loadDashboardData = async () => {
      try {
        const [memberData, trainerData, pendingData, enquiriesSnap] = await Promise.all([
          fetchUsersByRole('member'),
          fetchUsersByRole('trainer'),
          fetchPendingMemberRequests(),
          getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(20))),
        ])

        setMembers(memberData)
        setTrainers(trainerData)
        setPendingRequests(pendingData)
        setEnquiries(enquiriesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
      } catch (error) {
        console.error('Failed to load admin dashboard data:', error)
        setPageError('Unable to load admin dashboard information. Please refresh.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [userProfile])

  async function handleApprovePending(request) {
    setPageError('')
    setPageMessage('')
    setProcessingRequestId(request.id)

    try {
      await approvePendingMemberRequest(request.id)
      await sendNotification({
        title: 'Membership Approved',
        message: 'Your membership request has been approved. Welcome to Glory Fitness!',
        type: 'announcement',
        createdByUid: 'admin',
        createdByRole: 'admin',
        memberUid: request.id,
        memberName: request.name || request.email || 'Member',
      })
      setPageMessage(`Approved membership request for ${request.name || request.email}.`)
      const [updatedMembers, updatedPending] = await Promise.all([
        fetchUsersByRole('member'),
        fetchPendingMemberRequests(),
      ])
      setMembers(updatedMembers)
      setPendingRequests(updatedPending)
    } catch (error) {
      console.error('Failed to approve membership request:', error)
      setPageError('Unable to approve the request. Please try again.')
    } finally {
      setProcessingRequestId('')
    }
  }

  async function handleRejectPending(request) {
    setPageError('')
    setPageMessage('')
    setProcessingRequestId(request.id)

    try {
      await rejectPendingMemberRequest(request.id)
      await sendNotification({
        title: 'Membership Request Rejected',
        message: 'Your membership request was not approved at this time. Please contact support for help.',
        type: 'info',
        createdByUid: 'admin',
        createdByRole: 'admin',
        memberUid: request.id,
        memberName: request.name || request.email || 'Member',
      })
      setPageMessage(`Rejected membership request for ${request.name || request.email}.`)
      const updatedPending = await fetchPendingMemberRequests()
      setPendingRequests(updatedPending)
    } catch (error) {
      console.error('Failed to reject membership request:', error)
      setPageError('Unable to reject the request. Please try again.')
    } finally {
      setProcessingRequestId('')
    }
  }

  const stats = useMemo(
    () => [
      {
        title: 'Total Members',
        value: members.length,
        change: `+${members.length}`,
        icon: Users,
      },
      {
        title: 'Active Trainers',
        value: trainers.length,
        change: `+${trainers.length}`,
        icon: UserCheck,
      },
      {
        title: 'Pending Requests',
        value: pendingRequests.length,
        change: `+${pendingRequests.length}`,
        icon: Bell,
      },
      {
        title: 'New Enquiries',
        value: enquiries.length,
        change: `+${enquiries.length}`,
        icon: MessageSquare,
      },
    ],
    [members.length, trainers.length, pendingRequests.length, enquiries.length]
  )

  const totalRevenue = useMemo(
    () => members.reduce((sum, member) => sum + (planPrice[member.plan] ? planPrice[member.plan] : 0), 0),
    [members]
  )

  if (!userProfile) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {userProfile.name ? userProfile.name : 'Admin'}. Here is the current studio overview.
        </p>
        {pageError && <p className="text-sm text-destructive mt-3">{pageError}</p>}
        {pageMessage && <p className="text-sm text-green-500 mt-3">{pageMessage}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold mt-2">{stat.value}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{stat.change} this month</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Recent Members
                </CardTitle>
                <CardDescription>Latest member registrations and active plans.</CardDescription>
              </div>
              <Link href="/dashboard/members" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading members...</p>
            ) : members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members registered yet.</p>
            ) : (
              members.slice(0, 5).map((member) => (
                <div key={member.id} className="rounded-xl bg-secondary/50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{displayName(member)}</p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase text-primary">
                      {member.plan ? member.plan : 'Unassigned'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Joined {formatDate(member.createdAt)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Recent Enquiries
                </CardTitle>
                <CardDescription>Messages from prospective members.</CardDescription>
              </div>
              <Link href="/dashboard/enquiries" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading enquiries...</p>
            ) : enquiries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No enquiries yet.</p>
            ) : (
              enquiries.slice(0, 3).map((enquiry) => (
                <div key={enquiry.id} className="rounded-xl bg-secondary/50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{enquiry.name ? enquiry.name : 'Unknown'}</p>
                      <p className="text-sm text-muted-foreground">{enquiry.email}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase text-primary">
                      {enquiry.status ? enquiry.status : 'New'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{enquiry.message ? enquiry.message : 'No message provided.'}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Revenue Snapshot
                </CardTitle>
                <CardDescription>Estimated recurring revenue from active plans.</CardDescription>
              </div>
              <span className="text-sm text-muted-foreground">Updated live</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Basic', value: members.filter((member) => member.plan === 'basic').length },
                { label: 'Standard', value: members.filter((member) => member.plan === 'standard').length },
                { label: 'Premium', value: members.filter((member) => member.plan === 'premium').length },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/10 bg-secondary/50 p-4">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-2 text-xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-secondary/50 p-4">
              <p className="text-sm text-muted-foreground">Total monthly revenue</p>
              <p className="mt-2 text-3xl font-bold">{formatCurrency(totalRevenue)}</p>
            </div>
            <Link href="/dashboard/reports" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
              View reports
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Pending Membership Requests
                </CardTitle>
                <CardDescription>Review new member join requests and approve or reject them.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading membership requests...</p>
            ) : pendingRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending membership requests.</p>
            ) : (
              pendingRequests.slice(0, 4).map((request) => (
                <div key={request.id} className="rounded-xl bg-secondary/50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{request.name || request.email}</p>
                      <p className="text-sm text-muted-foreground">{request.email}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase text-primary">
                      {request.plan ? request.plan : 'Basic'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">Requested on {formatDate(request.requestedAt || request.createdAt)}</p>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" disabled={processingRequestId === request.id} onClick={() => handleApprovePending(request)}>
                      {processingRequestId === request.id ? 'Processing…' : 'Approve'}
                    </Button>
                    <Button size="sm" variant="outline" disabled={processingRequestId === request.id} onClick={() => handleRejectPending(request)}>
                      Reject
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-primary" />
                  Trainer Summary
                </CardTitle>
                <CardDescription>Preview of active trainers and pending approvals.</CardDescription>
              </div>
              <span className="text-sm text-muted-foreground">Staff overview</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-secondary/50 p-4">
              <p className="text-sm text-muted-foreground">Active trainers</p>
              <p className="mt-2 text-2xl font-semibold">{trainers.length}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-secondary/50 p-4">
              <p className="text-sm text-muted-foreground">Pending member approvals</p>
              <p className="mt-2 text-2xl font-semibold">{pendingRequests.length}</p>
            </div>
            <Link href="/dashboard/trainers" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
              Manage trainers
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
