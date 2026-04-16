'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Plus, MoreHorizontal, Users, Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/lib/auth-context'
import { fetchUsersByRole } from '@/lib/dashboard-data'

function formatDateValue(value) {
  if (!value) return 'Unknown'
  const date = value?.toDate ? value.toDate() : new Date(value?.seconds ? value.seconds * 1000 : value)
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function TrainersPage() {
  const router = useRouter()
  const { userProfile } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTrainer, setSelectedTrainer] = useState(null)
  const [trainers, setTrainers] = useState([])
  const [members, setMembers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [pageError, setPageError] = useState('')
  const [pageMessage, setPageMessage] = useState('')
  const [processingTrainerId, setProcessingTrainerId] = useState('')

  useEffect(() => {
    if (!userProfile) return

    const verifyAdmin = async () => {
      if (userProfile.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      try {
        const profileDoc = await getDoc(doc(db, 'users', userProfile.uid))
        const profileData = profileDoc.exists() ? profileDoc.data() : null
        if (profileData?.role !== 'admin') {
          router.push('/dashboard')
          return
        }

        setIsAuthorized(true)
      } catch (error) {
        console.error('Failed to verify admin profile:', error)
        router.push('/dashboard')
      }
    }

    verifyAdmin()
  }, [userProfile, router])

  useEffect(() => {
    if (!isAuthorized) return

    const loadTrainers = async () => {
      setIsLoading(true)
      const [trainerData, memberData] = await Promise.all([
        fetchUsersByRole('trainer'),
        fetchUsersByRole('member'),
      ])
      setTrainers(trainerData)
      setMembers(memberData)
      setIsLoading(false)
    }

    loadTrainers()
  }, [isAuthorized])

  const trainersWithStats = useMemo(
    () =>
      Array.from(
        new Map(
          trainers.map((trainer) => [
            trainer.id,
            {
              ...trainer,
              assignedMembers: members.filter((member) => member.assignedTrainerId === trainer.id).length,
              joinDate: formatDateValue(trainer.createdAt),
              specialization: trainer.specialization || 'General Training',
              status: trainer.status || 'active',
              rating: trainer.rating || null,
              bio: trainer.bio || 'No profile information available.',
            },
          ])
        ).values()
      ),
    [members, trainers]
  )

  const filteredTrainers = useMemo(
    () =>
      trainersWithStats.filter(
        (trainer) =>
          trainer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          trainer.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [searchQuery, trainersWithStats]
  )

  async function handleRemoveTrainer(trainer) {
    setPageError('')
    setPageMessage('')
    setProcessingTrainerId(trainer.id)

    try {
      const assignedMembers = members.filter((member) => member.assignedTrainerId === trainer.id)

      await updateDoc(doc(db, 'users', trainer.id), {
        role: 'deleted',
        updatedAt: new Date(),
      })

      await Promise.all(
        assignedMembers.map((member) =>
          updateDoc(doc(db, 'users', member.id), {
            assignedTrainerId: '',
            assignedTrainerName: '',
            updatedAt: new Date(),
          })
        )
      )

      setTrainers((prev) => prev.filter((item) => item.id !== trainer.id))
      setMembers((prev) =>
        prev.map((member) =>
          member.assignedTrainerId === trainer.id
            ? { ...member, assignedTrainerId: '', assignedTrainerName: '' }
            : member
        )
      )
      if (selectedTrainer?.id === trainer.id) {
        setSelectedTrainer(null)
      }
      setPageMessage('Trainer removed successfully.')
    } catch (error) {
      setPageError('Unable to remove trainer. Please try again.')
    } finally {
      setProcessingTrainerId('')
    }
  }

  if (!isAuthorized) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Trainers Management</h1>
          <p className="text-muted-foreground mt-1">Manage gym trainers and their assignments</p>
        </div>
        <Button className="gap-2" onClick={() => router.push('/admin/trainers/add')}>
          <Plus className="w-4 h-4" />
          Add Trainer
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Trainers</p>
            <p className="text-2xl font-bold">{trainersWithStats.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Active Trainers</p>
            <p className="text-2xl font-bold text-green-500">
              {trainersWithStats.filter((trainer) => trainer.status === 'active').length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Assigned Members</p>
            <p className="text-2xl font-bold text-primary">
              {trainersWithStats.reduce((sum, t) => sum + t.assignedMembers, 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search trainers..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-secondary border-border" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trainers Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            <div className="lg:col-span-2 rounded-xl border border-border bg-secondary/30 p-8 text-center text-muted-foreground">
              Loading trainers...
            </div>
          ) : filteredTrainers.length === 0 ? (
            <div className="lg:col-span-2 rounded-xl border border-border bg-secondary/30 p-8 text-center text-muted-foreground">
              No trainers found.
            </div>
          ) : (
            filteredTrainers.map((trainer) => (
              <Card key={trainer.id} className={`bg-card border-border cursor-pointer transition-colors ${selectedTrainer?.id === trainer.id ? 'border-primary' : 'hover:border-primary/50'}`} onClick={() => setSelectedTrainer(trainer)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary text-lg">
                        {trainer.name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{trainer.name}</h3>
                        <p className="text-sm text-primary">{trainer.specialization}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem>Edit Details</DropdownMenuItem>
                        <DropdownMenuItem>Assign Members</DropdownMenuItem>
                        {userProfile?.role === 'admin' ? (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleRemoveTrainer(trainer)}
                            disabled={processingTrainerId === trainer.id}
                          >
                            Remove Trainer
                          </DropdownMenuItem>
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="text-center p-2 rounded-lg bg-secondary/50">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">{trainer.assignedMembers}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Members</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-secondary/50">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-semibold">{trainer.rating || '-'}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Rating</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-secondary/50">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trainer.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                        {trainer.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Trainer Details Panel */}
        <div className="lg:col-span-1">
          {selectedTrainer ? (
            <Card className="bg-card border-border sticky top-6">
              <CardHeader>
                <CardTitle>Trainer Details</CardTitle>
                <CardDescription>Full profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-2xl mx-auto">
                    {selectedTrainer.name?.charAt(0)}
                  </div>
                  <h3 className="font-semibold text-lg mt-3">{selectedTrainer.name}</h3>
                  <p className="text-sm text-primary">{selectedTrainer.specialization}</p>
                </div>

                <p className="text-sm text-muted-foreground text-center">{selectedTrainer.bio}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-muted-foreground">Email</span>
                    <span className="text-sm font-medium truncate ml-2">{selectedTrainer.email}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-muted-foreground">Phone</span>
                    <span className="text-sm font-medium">{selectedTrainer.phone}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-muted-foreground">Joined</span>
                    <span className="text-sm font-medium">{selectedTrainer.joinDate}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-muted-foreground">Members</span>
                    <span className="text-sm font-medium">{selectedTrainer.assignedMembers}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button className="w-full" onClick={() => router.push('/dashboard/members')}>
                    Assign Members
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => router.push('/dashboard/schedule')}>
                    View Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center text-muted-foreground">
                <p>Select a trainer to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
