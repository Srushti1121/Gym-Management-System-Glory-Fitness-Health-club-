'use client'

import { useEffect, useState } from 'react'
import { Utensils, Droplets, Apple, Beef, Wheat, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/lib/auth-context'
import { fetchTrainerMembers, getMemberDietPlan, saveMemberDietPlan, defaultDietPlan } from '@/lib/member-data'

function calculateMealCalories(meal) {
  const protein = Number(meal.protein || 0)
  const carbs = Number(meal.carbs || 0)
  const fats = Number(meal.fats || 0)
  if (Number.isNaN(protein) || Number.isNaN(carbs) || Number.isNaN(fats)) {
    return Number(meal.calories || 0)
  }
  return Math.round(protein * 4 + carbs * 4 + fats * 9)
}

function getDietPlanCalories(dietPlan) {
  const meals = dietPlan?.meals || []
  const totalFromMeals = meals.reduce((sum, meal) => {
    const mealCalories = Number(meal.calories || calculateMealCalories(meal))
    return sum + (Number.isNaN(mealCalories) ? 0 : mealCalories)
  }, 0)
  if (totalFromMeals > 0) {
    return totalFromMeals.toString()
  }
  return dietPlan?.calories?.toString().trim() || '0'
}

export default function DietPlansPage() {
  const { userProfile } = useAuth()
  const [clients, setClients] = useState([])
  const [loadError, setLoadError] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState('')
  const [dietGoal, setDietGoal] = useState('High-protein lean muscle support')
  const [dietCalories, setDietCalories] = useState('2200')
  const [dietWaterLitres, setDietWaterLitres] = useState('4')
  const [createError, setCreateError] = useState('')
  const [createSuccess, setCreateSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function loadClients() {
      if (!userProfile?.uid || userProfile.role !== 'trainer') {
        setLoadError('Trainer access required.')
        return
      }

      try {
        const members = await fetchTrainerMembers(userProfile.uid)
        if (!active) return
        setClients(members)
        setLoadError('')
      } catch (error) {
        console.error('Failed to load diet plans:', error)
        if (!active) return
        setLoadError('Could not load diet data right now.')
      }
    }

    loadClients()
    return () => {
      active = false
    }
  }, [userProfile])

  const diets = clients.map((client) => ({
    client,
    dietPlan: getMemberDietPlan(client),
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Diet Plans</h1>
          <p className="text-muted-foreground mt-1">
            Assigned client diet plans for your training group
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={(open) => {
          setIsCreateOpen(open)
          if (!open) {
            setCreateError('')
            setCreateSuccess('')
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Create Diet Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>Create Diet Plan</DialogTitle>
              <DialogDescription>Create a diet plan for an assigned member</DialogDescription>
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
                <label className="text-sm font-medium">Goal</label>
                <Textarea
                  value={dietGoal}
                  onChange={(e) => setDietGoal(e.target.value)}
                  className="bg-secondary border-border resize-none"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Calories</label>
                  <Input
                    value={dietCalories}
                    onChange={(e) => setDietCalories(e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Water (L)</label>
                  <Input
                    value={dietWaterLitres}
                    onChange={(e) => setDietWaterLitres(e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={async () => {
                  setCreateError('')
                  setCreateSuccess('')
                  if (!selectedClientId || !dietGoal.trim() || !dietCalories.trim() || !dietWaterLitres.trim()) {
                    setCreateError('Please fill all diet plan fields.')
                    return
                  }
                  try {
                    await saveMemberDietPlan(selectedClientId, {
                      ...defaultDietPlan,
                      goal: dietGoal.trim(),
                      calories: dietCalories.trim(),
                      waterLitres: dietWaterLitres.trim(),
                    }, userProfile)
                    setCreateSuccess('Diet plan saved successfully.')
                    setSelectedClientId('')
                    setDietGoal('High-protein lean muscle support')
                    setDietCalories('2200')
                    setDietWaterLitres('4')
                    const members = await fetchTrainerMembers(userProfile.uid)
                    setClients(members)
                  } catch (error) {
                    console.error('Failed to save diet plan:', error)
                    setCreateError('Could not create the diet plan. Please try again.')
                  }
                }}>
                  Save Plan
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      {diets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-secondary p-6 text-sm text-muted-foreground">
          No assigned client diet plans available yet.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {diets.map(({ client, dietPlan }) => (
            <Card key={client.id} className="bg-card border-border">
              <CardHeader>
                <CardTitle>{client.name}</CardTitle>
                <CardDescription>{dietPlan.goal || 'Assigned diet goal'}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-sm text-muted-foreground">Calories</p>
                    <p className="mt-1 text-lg font-semibold">{getDietPlanCalories(dietPlan) || 'N/A'} kcal</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-sm text-muted-foreground">Water</p>
                    <p className="mt-1 text-lg font-semibold">{dietPlan.waterLitres || 'N/A'} L</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {(dietPlan.meals || []).map((meal, mealIndex) => (
                    <div key={mealIndex} className="rounded-lg bg-secondary/50 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold">{meal.name}</p>
                          <p className="text-xs text-muted-foreground">{meal.time}</p>
                        </div>
                        <p className="text-sm text-primary">{meal.calories} kcal</p>
                      </div>
                      <p className="text-xs text-muted-foreground">P {meal.protein}g • C {meal.carbs}g • F {meal.fats}g</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
