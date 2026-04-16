'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, Copy, Users, Dumbbell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/lib/auth-context'
import { fetchTrainerMembers, getMemberWorkoutPlan, saveMemberWorkoutPlan, removeMemberWorkoutPlan, defaultWorkoutPlan } from '@/lib/member-data'

export default function WorkoutPlansPage() {
  const { userProfile } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedClientId, setSelectedClientId] = useState('')
  const [planTitle, setPlanTitle] = useState('')
  const [planDuration, setPlanDuration] = useState('4 weeks')
  const [planGoal, setPlanGoal] = useState('Build consistency and full-body strength')
  const [createError, setCreateError] = useState('')
  const [createSuccess, setCreateSuccess] = useState('')
  const [planDialogMode, setPlanDialogMode] = useState('create')
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [detailClient, setDetailClient] = useState(null)
  const [deleteLoadingId, setDeleteLoadingId] = useState('')

  useEffect(() => {
    let active = true

    async function loadClients() {
      if (!userProfile?.uid || userProfile.role !== 'trainer') {
        setLoading(false)
        return
      }

      try {
        const members = await fetchTrainerMembers(userProfile.uid)
        if (!active) return
        setClients(members)
      } catch (err) {
        console.error('Unable to load workout plans:', err)
        if (!active) return
        setLoadError('Could not load workout plans right now.')
      } finally {
        if (!active) return
        setLoading(false)
      }
    }

    loadClients()

    return () => {
      active = false
    }
  }, [userProfile])

  const openEditPlanDialog = (client) => {
    const plan = client.workoutPlan || defaultWorkoutPlan
    setPlanDialogMode('edit')
    setSelectedClientId(client.id)
    setPlanTitle(plan.title || '')
    setPlanDuration(plan.duration || '4 weeks')
    setPlanGoal(plan.goal || '')
    setCreateError('')
    setCreateSuccess('')
    setIsCreateOpen(true)
  }

  const openCreatePlanDialog = () => {
    setPlanDialogMode('create')
    setSelectedClientId('')
    setPlanTitle('')
    setPlanDuration('4 weeks')
    setPlanGoal('Build consistency and full-body strength')
    setCreateError('')
    setCreateSuccess('')
    setIsCreateOpen(true)
  }

  const handleSavePlan = async () => {
    setCreateError('')
    setCreateSuccess('')

    if (!selectedClientId || !planTitle.trim() || !planDuration.trim() || !planGoal.trim()) {
      setCreateError('Please fill all workout plan fields.')
      return
    }

    try {
      const existingPlan = clients.find((client) => client.id === selectedClientId)?.workoutPlan || defaultWorkoutPlan
      await saveMemberWorkoutPlan(selectedClientId, {
        ...existingPlan,
        title: planTitle.trim(),
        duration: planDuration.trim(),
        goal: planGoal.trim(),
      }, userProfile)

      setCreateSuccess(planDialogMode === 'edit' ? 'Workout plan updated successfully.' : 'Workout plan created successfully.')
      const members = await fetchTrainerMembers(userProfile.uid)
      setClients(members)
      setIsCreateOpen(false)
    } catch (err) {
      console.error('Failed to save workout plan:', err)
      setCreateError('Could not save the workout plan. Please try again.')
    }
  }

  const handleViewPlan = (client) => {
    setDetailClient(client)
    setIsViewOpen(true)
  }

  const handleDeletePlan = async (client) => {
    if (!confirm(`Delete the workout plan for ${client.name || 'this member'}?`)) {
      return
    }

    setDeleteLoadingId(client.id)
    try {
      await removeMemberWorkoutPlan(client.id)
      const members = await fetchTrainerMembers(userProfile.uid)
      setClients(members)
    } catch (err) {
      console.error('Could not delete workout plan:', err)
    } finally {
      setDeleteLoadingId('')
    }
  }

  const handleCopyPlan = async (client) => {
    const plan = client.workoutPlan || defaultWorkoutPlan
    const details = `Title: ${plan.title}\nGoal: ${plan.goal}\nDuration: ${plan.duration}\nExercises: ${plan.days?.map((day) => day.exercises?.map((exercise) => exercise.name).join(', ')).join('; ') || 'None'}`

    try {
      await navigator.clipboard.writeText(details)
      alert('Plan details copied to clipboard.')
    } catch (err) {
      console.error('Could not copy workout plan:', err)
      alert('Unable to copy plan details.')
    }
  }

  const workoutPlans = clients.map((client) => {
    const hasPlan = !!client.workoutPlan
    const plan = client.workoutPlan || {
      title: `No plan assigned`,
      duration: 'Pending',
      goal: 'Create a workout plan for this member to get started.',
      days: [],
    }
    const exercises = plan.days?.reduce((sum, day) => sum + (day.exercises?.length || 0), 0) || 0
    return {
      id: client.id,
      title: plan.title || `Plan for ${client.name}`,
      description: plan.goal || `Current plan for ${client.name}`,
      assignedTo: hasPlan ? [client.name] : [],
      exercises,
      duration: plan.duration || 'Auto',
      category: hasPlan ? 'Assigned' : 'Unassigned',
      createdAt: client.workoutPlan?.updatedAt || client.updatedAt || new Date().toLocaleDateString(),
      client,
      hasPlan,
    }
  })

  const filteredPlans = workoutPlans.filter((plan) =>
    plan.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Workout Plans</h1>
          <p className="text-muted-foreground mt-1">Create and manage workout plans for your clients</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={(open) => {
          setIsCreateOpen(open)
          if (!open) {
            setCreateError('')
            setCreateSuccess('')
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={openCreatePlanDialog}>
              <Plus className="w-4 h-4" />
              Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>{planDialogMode === 'edit' ? 'Edit Workout Plan' : 'Create Workout Plan'}</DialogTitle>
              <DialogDescription>
                {planDialogMode === 'edit'
                  ? 'Update the workout plan for your selected member.'
                  : 'Create a new workout plan for one of your assigned members'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {createError && <p className="text-sm text-destructive">{createError}</p>}
              {createSuccess && <p className="text-sm text-green-500">{createSuccess}</p>}
              <div className="space-y-2">
                <label className="text-sm font-medium">Member</label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                  disabled={planDialogMode === 'edit'}
                >
                  <option value="">Select member</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name || client.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Plan Title</label>
                <Input
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder="e.g., Beginner Strength Program"
                  className="bg-secondary border-border"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <Input
                  value={planDuration}
                  onChange={(e) => setPlanDuration(e.target.value)}
                  placeholder="e.g., 4 weeks"
                  className="bg-secondary border-border"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Goal</label>
                <Textarea
                  value={planGoal}
                  onChange={(e) => setPlanGoal(e.target.value)}
                  placeholder="Describe the workout objective..."
                  className="bg-secondary border-border resize-none"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSavePlan}>
                  {planDialogMode === 'edit' ? 'Update Plan' : 'Save Plan'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={isViewOpen} onOpenChange={(open) => {
          setIsViewOpen(open)
          if (!open) setDetailClient(null)
        }}>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>Workout plan details</DialogTitle>
              <DialogDescription>Review the selected member's workout plan and progress.</DialogDescription>
            </DialogHeader>
            {detailClient ? (
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Member</p>
                  <p className="text-sm">{detailClient.name || detailClient.email}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Plan Title</p>
                  <p className="text-sm">{detailClient.workoutPlan?.title || 'No plan assigned'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Duration</p>
                  <p className="text-sm">{detailClient.workoutPlan?.duration || 'Pending'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Goal</p>
                  <p className="text-sm">{detailClient.workoutPlan?.goal || 'Create a plan to get started.'}</p>
                </div>
                {detailClient.workoutPlan?.days?.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Exercises</p>
                    <div className="space-y-2">
                      {detailClient.workoutPlan.days.map((day, index) => (
                        <div key={index} className="rounded-lg border border-border p-3 bg-secondary">
                          <p className="text-sm font-semibold">{day.day} - {day.focus}</p>
                          <p className="text-xs text-muted-foreground">Duration: {day.duration}</p>
                          <p className="text-xs text-muted-foreground">Calories: {day.calories}</p>
                          <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                            {day.exercises?.map((exercise, idx) => (
                              <li key={idx}>{exercise.name || exercise}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                <Button className="w-full" onClick={() => setIsViewOpen(false)}>
                  Close
                </Button>
              </div>
            ) : (
              <div className="mt-4 text-sm text-muted-foreground">No workout plan selected.</div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search plans..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-secondary border-border" />
      </div>

      {loading && (
        <div className="rounded-xl border border-border bg-secondary p-6 text-sm text-muted-foreground">Loading workout plans…</div>
      )}
      {loadError && (
        <div className="rounded-xl border border-red-500 bg-red-500/10 p-6 text-sm text-red-300">{loadError}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{workoutPlans.length}</p>
                <p className="text-sm text-muted-foreground">Plan cards</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{workoutPlans.filter((p) => p.category === 'Assigned').length}</p>
                <p className="text-sm text-muted-foreground">Assigned plans</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <Copy className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{workoutPlans.filter((p) => p.category !== 'Assigned').length}</p>
                <p className="text-sm text-muted-foreground">Unassigned plans</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlans.map((plan) => (
          <Card key={plan.id} className="bg-card border-border hover:border-primary/50 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{plan.category}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditPlanDialog(plan.client)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCopyPlan(plan.client)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDeletePlan(plan.client)}
                    disabled={!plan.hasPlan || deleteLoadingId === plan.client.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardTitle className="text-lg mt-2">{plan.title}</CardTitle>
              <CardDescription className="line-clamp-2">{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Exercises</span>
                  <span className="font-medium">{plan.exercises}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{plan.duration}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Assigned</span>
                  <span className="font-medium">{plan.assignedTo.length > 0 ? `${plan.assignedTo.length} clients` : 'Not assigned'}</span>
                </div>
                {plan.assignedTo.length > 0 && (
                  <div className="flex -space-x-2 pt-2">
                    {plan.assignedTo.slice(0, 3).map((client, index) => (
                      <div key={index} className="w-8 h-8 rounded-full bg-primary/10 border-2 border-background flex items-center justify-center text-xs font-medium text-primary" title={client}>
                        {client.charAt(0)}
                      </div>
                    ))}
                    {plan.assignedTo.length > 3 && (
                      <div className="w-8 h-8 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs font-medium">+{plan.assignedTo.length - 3}</div>
                    )}
                  </div>
                )}
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => handleViewPlan(plan.client)}>
                View Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

