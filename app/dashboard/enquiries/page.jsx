'use client'
import { useEffect, useMemo, useState } from 'react'
import { Search, Mail, Phone, MessageSquare, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { fetchAllEnquiries, updateEnquiry } from '@/lib/dashboard-data'

function formatDate(value) {
  if (!value) return 'Unknown'
  const date = value.toDate ? value.toDate() : new Date(value.seconds ? value.seconds * 1000 : value)
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function EnquiriesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [reply, setReply] = useState('')
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [savingReply, setSavingReply] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [sendingResponse, setSendingResponse] = useState(false)

  useEffect(() => {
    let active = true
    const loadEnquiries = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchAllEnquiries()
        if (!active) return
        setEnquiries(data)
        setSelectedEnquiry((current) => current ? data.find((item) => item.id === current.id) || data[0] : data[0] || null)
      } catch (err) {
        console.error('Failed to load enquiries:', err)
        if (active) setError('Unable to load enquiries. Please refresh.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadEnquiries()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setReply(selectedEnquiry?.reply || '')
    setActionError('')
    setActionMessage('')
  }, [selectedEnquiry])

  const updateSelectedEnquiry = (updated) => {
    setEnquiries((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    setSelectedEnquiry(updated)
  }

  const sendEmailToVisitor = async (enquiry) => {
    if (!enquiry?.email || !enquiry?.reply) {
      throw new Error('Email address and reply are required.')
    }

    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: enquiry.email,
        visitorName: enquiry.name,
        reply: enquiry.reply,
        originalMessage: enquiry.message,
        subject: 'Reply to your enquiry at Glory Fitness',
      }),
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      const errorMessage = result?.error || 'Failed to send email.'
      throw new Error(errorMessage)
    }

    if (result?.success === false && result?.configured === false) {
      return { success: false, configured: false, message: result.message || 'SendGrid is not configured.' }
    }

    return { success: true, configured: true }
  }

  const sendResponseToVisitor = async (enquiry) => {
    if (!enquiry?.email) {
      throw new Error('No email address available to send this reply.')
    }

    const result = await sendEmailToVisitor(enquiry)
    if (!result.configured) {
      return { channel: 'none', reason: result.message }
    }

    return { channel: 'email' }
  }

  const handleSendReply = async () => {
    if (!selectedEnquiry) return
    if (!reply.trim()) {
      setActionError('Reply message cannot be empty.')
      return
    }

    setSavingReply(true)
    setActionError('')
    setActionMessage('')

    try {
      const updated = {
        ...selectedEnquiry,
        reply: reply.trim(),
        status: selectedEnquiry.status === 'new' ? 'contacted' : selectedEnquiry.status,
        respondedAt: new Date(),
      }

      await updateEnquiry(selectedEnquiry.id, {
        reply: reply.trim(),
        status: updated.status,
        respondedAt: new Date(),
      })

      updateSelectedEnquiry(updated)

      setSendingResponse(true)
      try {
        const result = await sendResponseToVisitor(updated)
        if (result.channel === 'sms') {
          setActionMessage('Reply saved and SMS sent to the visitor.')
        } else if (result.channel === 'email') {
          setActionMessage('Reply saved and email sent to the visitor.')
        } else {
          setActionMessage('Reply saved. Email notification is not configured, so the visitor was not notified.')
        }
      } catch (deliveryError) {
        console.error('Failed to send response:', deliveryError)
        setActionError(`Reply saved, but visitor notification failed: ${deliveryError.message}`)
      } finally {
        setSendingResponse(false)
      }
    } catch (err) {
      console.error('Failed to save reply:', err)
      setActionError('Unable to save reply. Please try again.')
    } finally {
      setSavingReply(false)
    }
  }

  const handleChangeStatus = async (newStatus) => {
    if (!selectedEnquiry) return

    setStatusUpdating(true)
    setActionError('')
    setActionMessage('')

    try {
      const updated = {
        ...selectedEnquiry,
        status: newStatus,
        updatedAt: new Date(),
      }

      await updateEnquiry(selectedEnquiry.id, { status: newStatus })
      updateSelectedEnquiry(updated)
      setActionMessage(`Enquiry status changed to ${newStatus}.`)
    } catch (err) {
      console.error('Failed to update status:', err)
      setActionError('Unable to update enquiry status. Please try again.')
    } finally {
      setStatusUpdating(false)
    }
  }

  const filteredEnquiries = useMemo(
    () =>
      enquiries
        .filter((enquiry) => {
          const query = searchQuery.toLowerCase()
          const matchesSearch = enquiry.name?.toLowerCase().includes(query) || enquiry.email?.toLowerCase().includes(query)
          const matchesFilter = filterStatus === 'all' || enquiry.status === filterStatus
          return matchesSearch && matchesFilter
        })
        .map((enquiry) => ({
          ...enquiry,
          date: enquiry.createdAt ? formatDate(enquiry.createdAt) : 'Unknown',
        })),
    [enquiries, filterStatus, searchQuery]
  )

  const getStatusIcon = (status) => {
    switch (status) {
      case 'new':
        return <Clock className="w-4 h-4" />
      case 'contacted':
        return <Mail className="w-4 h-4" />
      case 'converted':
        return <CheckCircle2 className="w-4 h-4" />
      case 'closed':
        return <XCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'new':
        return 'bg-primary/10 text-primary'
      case 'contacted':
        return 'bg-blue-500/10 text-blue-500'
      case 'converted':
        return 'bg-green-500/10 text-green-500'
      case 'closed':
        return 'bg-secondary text-muted-foreground'
      default:
        return 'bg-secondary text-muted-foreground'
    }
  }

  const statusCounts = useMemo(
    () => ({
      total: enquiries.length,
      new: enquiries.filter((e) => e.status === 'new').length,
      contacted: enquiries.filter((e) => e.status === 'contacted').length,
    }),
    [enquiries]
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Enquiries</h1>
        <p className="text-muted-foreground mt-1">Manage and respond to potential member enquiries</p>
        {error && <p className="text-sm text-destructive mt-3">{error}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Enquiries</p>
            <p className="text-2xl font-bold">{statusCounts.total}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">New</p>
            <p className="text-2xl font-bold text-primary">{statusCounts.new}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Contacted</p>
            <p className="text-2xl font-bold text-blue-500">{statusCounts.contacted}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search enquiries..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-secondary border-border" />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="p-2 rounded-lg bg-secondary border border-border">
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <Card className="bg-card border-border p-8 text-center text-muted-foreground">Loading enquiries...</Card>
          ) : filteredEnquiries.length === 0 ? (
            <Card className="bg-card border-border p-8 text-center text-muted-foreground">No enquiries found.</Card>
          ) : (
            filteredEnquiries.map((enquiry) => (
              <Card key={enquiry.id} className={`bg-card border-border cursor-pointer transition-colors ${selectedEnquiry?.id === enquiry.id ? 'border-primary' : 'hover:border-primary/50'}`} onClick={() => setSelectedEnquiry(enquiry)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                        {enquiry.name?.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{enquiry.name}</h3>
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(enquiry.status)}`}>
                            {getStatusIcon(enquiry.status)}
                            {enquiry.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{enquiry.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{enquiry.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{enquiry.message}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-1">
          {selectedEnquiry ? (
            <Card className="bg-card border-border sticky top-6">
              <CardHeader>
                <CardTitle>Enquiry Details</CardTitle>
                <CardDescription>View and respond to enquiry</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xl">
                    {selectedEnquiry.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{selectedEnquiry.name}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedEnquiry.status)}`}>
                      {getStatusIcon(selectedEnquiry.status)}
                      {selectedEnquiry.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm truncate">{selectedEnquiry.email}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{selectedEnquiry.phone}</span>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Message</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedEnquiry.message}</p>
                </div>

                {selectedEnquiry.reply && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg border border-border bg-secondary/50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium">Admin Reply</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{selectedEnquiry.reply}</p>
                    </div>
                  </div>
                )}

                {actionError && <p className="text-sm text-destructive">{actionError}</p>}
                {actionMessage && <p className="text-sm text-green-500">{actionMessage}</p>}

                {selectedEnquiry.status !== 'closed' && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Reply</label>
                      <Textarea placeholder="Type your response..." value={reply} onChange={(e) => setReply(e.target.value)} className="bg-secondary border-border resize-none" rows={4} />
                    </div>
                    <Button className="w-full" onClick={handleSendReply} disabled={savingReply || statusUpdating || sendingResponse}>
                      {sendingResponse ? 'Sending response...' : savingReply ? 'Saving...' : 'Send Reply'}
                    </Button>
                  </div>
                )}

                <div className="flex gap-2">
                  {selectedEnquiry.status === 'new' && (
                    <Button variant="outline" className="flex-1" onClick={() => handleChangeStatus('contacted')} disabled={savingReply || statusUpdating}>
                      Mark Contacted
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center text-muted-foreground">
                <p>Select an enquiry to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
