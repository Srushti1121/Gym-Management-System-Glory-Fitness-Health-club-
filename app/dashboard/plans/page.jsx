'use client';
import { useEffect, useMemo, useState } from 'react';
import { Plus, Edit, Trash2, Check, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { fetchHomepageContent, saveHomepageContent } from '@/lib/dashboard-data';
const initialPlans = [
    {
        id: 1,
        name: 'Basic',
        price: 29,
        duration: '1 month',
        features: [
            'Access to gym equipment',
            'Locker room access',
            'Free parking',
            'Basic fitness assessment',
        ],
        activeMembers: 45,
        popular: false,
    },
    {
        id: 2,
        name: 'Standard',
        price: 59,
        duration: '1 month',
        features: [
            'All Basic features',
            'Group fitness classes',
            'Diet plan consultation',
            'Personal trainer (2x/month)',
            'Sauna & steam room',
        ],
        activeMembers: 180,
        popular: true,
    },
    {
        id: 3,
        name: 'Premium',
        price: 99,
        duration: '1 month',
        features: [
            'All Standard features',
            'Unlimited personal training',
            'Custom workout plans',
            'Nutrition coaching',
            'Priority booking',
            '24/7 gym access',
        ],
        activeMembers: 95,
        popular: false,
    },
    {
        id: 4,
        name: 'Annual Basic',
        price: 290,
        duration: '12 months',
        features: [
            'All Basic features',
            '2 months free',
            'Annual fitness assessment',
        ],
        activeMembers: 32,
        popular: false,
    },
    {
        id: 5,
        name: 'Annual Premium',
        price: 990,
        duration: '12 months',
        features: [
            'All Premium features',
            '2 months free',
            'Free merchandise',
            'Guest passes (6/year)',
        ],
        activeMembers: 48,
        popular: false,
    },
];
export default function PlansPage() {
    const [plansState, setPlansState] = useState(initialPlans);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [planForm, setPlanForm] = useState({
        name: '',
        price: '',
        duration: '1 month',
        features: '',
        popular: false,
    });
    const [isSavingPlans, setIsSavingPlans] = useState(false);
    const [plansLoadError, setPlansLoadError] = useState('');

    useEffect(() => {
        let active = true;

        async function loadHomepagePlans() {
            try {
                const homepage = await fetchHomepageContent();
                if (!active) return;
                if (homepage?.plans?.length) {
                    setPlansState(
                        homepage.plans.map((plan, index) => ({
                            id: plan.id || index + 1,
                            activeMembers: plan.activeMembers || 0,
                            popular: plan.popular || false,
                            ...plan,
                        }))
                    );
                }
            } catch (error) {
                if (active) {
                    console.error('Failed to load homepage plans:', error);
                    setPlansLoadError('Unable to load saved plans. Falling back to defaults.');
                }
            }
        }

        loadHomepagePlans();
        return () => {
            active = false;
        };
    }, []);

    const totalMembers = useMemo(() => plansState.reduce((sum, p) => sum + p.activeMembers, 0), [plansState]);
    const totalRevenue = useMemo(() => plansState.reduce((sum, p) => sum + p.activeMembers * p.price, 0), [plansState]);

    const resetPlanForm = () => {
        setPlanForm({
            name: '',
            price: '',
            duration: '1 month',
            features: '',
            popular: false,
        });
    };

    const openAddDialog = () => {
        resetPlanForm();
        setEditingPlan(null);
        setDialogOpen(true);
    };

    const openEditDialog = (plan) => {
        setEditingPlan(plan);
        setPlanForm({
            name: plan.name,
            price: plan.price,
            duration: plan.duration,
            features: plan.features.join('\n'),
            popular: plan.popular,
        });
        setDialogOpen(true);
    };

    const handleDeletePlan = async (planId) => {
        setPlansState((current) => current.filter((plan) => plan.id !== planId));
        if (editingPlan?.id === planId) {
            setEditingPlan(null);
            setDialogOpen(false);
        }

        const nextPlans = plansState.filter((plan) => plan.id !== planId).map(({ id, ...plan }) => plan);
        setIsSavingPlans(true);
        try {
            await saveHomepageContent({ plans: nextPlans });
        } catch (err) {
            console.error('Failed to save plan deletion:', err);
        } finally {
            setIsSavingPlans(false);
        }
    };

    const handleSavePlan = async () => {
        const nextPlan = {
            id: editingPlan ? editingPlan.id : Math.max(0, ...plansState.map((plan) => plan.id)) + 1,
            name: planForm.name || 'New Plan',
            price: Number(planForm.price) || 0,
            duration: planForm.duration,
            features: planForm.features.split('\n').map((item) => item.trim()).filter(Boolean),
            activeMembers: editingPlan ? editingPlan.activeMembers : 0,
            popular: planForm.popular,
        };

        const nextPlansState = plansState.map((plan) => (plan.id === nextPlan.id ? nextPlan : plan));
        const updatedPlans = editingPlan ? nextPlansState : [...plansState, nextPlan];

        setPlansState(updatedPlans);
        setDialogOpen(false);
        setEditingPlan(null);
        resetPlanForm();

        const firestorePlans = updatedPlans.map(({ id, ...plan }) => plan);
        setIsSavingPlans(true);
        try {
            await saveHomepageContent({ plans: firestorePlans });
        } catch (err) {
            console.error('Failed to save plan:', err);
        } finally {
            setIsSavingPlans(false);
        }
    };

    const handlePlanFormChange = (field, value) => {
        setPlanForm((current) => ({ ...current, [field]: value }));
    };

    return (<div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Membership Plans</h1>
          <p className="text-muted-foreground mt-1">
            Manage pricing and plan features
          </p>
          {plansLoadError && <p className="mt-2 text-sm text-destructive">{plansLoadError}</p>}
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
            if (!open) {
              setEditingPlan(null);
              resetPlanForm();
            }
            setDialogOpen(open);
          }}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={openAddDialog}>
              <Plus className="w-4 h-4"/>
              Add Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
              <DialogDescription>
                {editingPlan ? 'Update membership plan details' : 'Add a new membership plan'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Plan Name</label>
                  <Input
                    placeholder="e.g., Gold"
                    value={planForm.name}
                    onChange={(e) => handlePlanFormChange('name', e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Price (₹)</label>
                  <Input
                    type="number"
                    placeholder="4900"
                    value={planForm.price}
                    onChange={(e) => handlePlanFormChange('price', e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <select
                  value={planForm.duration}
                  onChange={(e) => handlePlanFormChange('duration', e.target.value)}
                  className="w-full p-2 rounded-lg bg-secondary border border-border"
                >
                  <option>1 month</option>
                  <option>3 months</option>
                  <option>6 months</option>
                  <option>12 months</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Features (one per line)</label>
                <Textarea
                  placeholder="Access to gym equipment\nLocker room access\nFree parking"
                  value={planForm.features}
                  onChange={(e) => handlePlanFormChange('features', e.target.value)}
                  className="bg-secondary border-border resize-none"
                  rows={5}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="popular"
                  checked={planForm.popular}
                  onChange={(e) => handlePlanFormChange('popular', e.target.checked)}
                  className="rounded border-border"
                />
                <label htmlFor="popular" className="text-sm">Mark as Popular</label>
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSavePlan}>
                  {editingPlan ? 'Save Changes' : 'Create Plan'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Plans</p>
            <p className="text-2xl font-bold">{plansState.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Active Subscriptions</p>
            <p className="text-2xl font-bold text-primary">{totalMembers}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Monthly Revenue</p>
            <p className="text-2xl font-bold text-green-500">₹{totalRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plansState.map((plan) => (<Card key={plan.id} className={`bg-card border-border relative ${plan.popular ? 'border-primary' : ''}`}>
            {plan.popular && (<div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                Most Popular
              </div>)}
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.duration}</CardDescription>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(plan)}>
                    <Edit className="w-4 h-4"/>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeletePlan(plan.id)}>
                    <Trash2 className="w-4 h-4"/>
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold">₹{plan.price}</span>
                <span className="text-muted-foreground">/{plan.duration.split(' ')[1]}</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature, index) => (<li key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-primary"/>
                    </div>
                    <span className="text-muted-foreground">{feature}</span>
                  </li>))}
              </ul>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground"/>
                  <span className="text-sm">Active Members</span>
                </div>
                <span className="font-semibold text-primary">{plan.activeMembers}</span>
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
