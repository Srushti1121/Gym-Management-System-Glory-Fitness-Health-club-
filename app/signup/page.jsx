'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { formatIndianPhone, getFirstError, validateConfirmPassword, validateEmail, validateName, validatePassword, validatePhone, validatePlan } from '@/lib/validation';
const plans = [
    { id: 'basic', name: 'Basic', price: '600/mo' },
    { id: 'standard', name: 'Standard', price: '2000/mo' },
    { id: 'premium', name: 'Premium', price: '4000/mo' },
];

export default function SignupPage() {
    const router = useRouter();
    const { signUp } = useAuth();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        plan: 'standard',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    function validateStepOne(data = formData) {
        const errors = {
            name: validateName(data.name, 'Full name'),
            email: validateEmail(data.email),
            phone: validatePhone(data.phone, { required: true }),
            password: validatePassword(data.password),
            confirmPassword: validateConfirmPassword(data.password, data.confirmPassword),
            plan: '',
        };
        setFieldErrors(errors);
        return errors;
    }
    function validateStepTwo(data = formData) {
        const errors = {
            ...fieldErrors,
            plan: validatePlan(data.plan),
        };
        setFieldErrors(errors);
        return errors;
    }
    function updateField(field, value) {
        const nextData = { ...formData, [field]: value };
        setFormData(nextData);
        if (step === 1 && fieldErrors[field]) {
            validateStepOne(nextData);
        }
        if (step === 2 && field === 'plan' && fieldErrors.plan) {
            validateStepTwo(nextData);
        }
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (step === 1) {
            const errors = validateStepOne();
            const firstError = getFirstError(errors);
            if (firstError) {
                setError(firstError);
                return;
            }
            setStep(2);
            return;
        }
        const planErrors = validateStepTwo();
        const firstError = getFirstError(planErrors);
        if (firstError) {
            setError(firstError);
            return;
        }
        setLoading(true);
        try {
            await signUp(formData.email, formData.password, formData.name, formData.phone, formData.plan // 👈 pass plan
            );
            router.push('/dashboard');
        }
        catch {
            setError('Failed to create account. Email may already be in use.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-3 mb-8">
          <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-primary/30 bg-black/75 shadow-[0_0_28px_rgba(255,119,0,0.18)]">
            <Image src="/gloryfitnessimg.png" alt="Glory Fitness logo" width={52} height={52} className="h-12 w-12 object-contain"/>
          </span>
          <span className="font-bold text-2xl tracking-tight">
            Glory <span className="text-primary">Fitness</span>
          </span>
        </Link>

        <Card className="border-border bg-card/95 shadow-2xl shadow-black/40">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {step === 1 ? 'Create Account' : 'Choose Your Plan'}
            </CardTitle>
            <CardDescription>
              {step === 1
            ? 'Start your fitness journey today'
            : 'Select a membership plan to get started'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  {step > 1 ? <Check className="w-4 h-4"/> : '1'}
                </div>
                <span className="text-sm hidden sm:inline">Account</span>
              </div>
              <div className="w-8 h-0.5 bg-border"/>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
                  2
                </div>
                <span className="text-sm hidden sm:inline">Plan</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (<div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  {error}
                </div>)}

              {step === 1 ? (<>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input placeholder="John Doe" value={formData.name} onChange={(e) => updateField('name', e.target.value)} aria-invalid={!!fieldErrors.name} className="bg-secondary border-border"/>
                    {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input type="email" placeholder="your@email.com" value={formData.email} onChange={(e) => updateField('email', e.target.value)} aria-invalid={!!fieldErrors.email} className="bg-secondary border-border"/>
                    {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input type="tel" placeholder="9226943001" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} aria-invalid={!!fieldErrors.phone} className="bg-secondary border-border"/>
                    {fieldErrors.phone && <p className="text-sm text-destructive">{fieldErrors.phone}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <Input type={showPassword ? 'text' : 'password'} placeholder="Create a password" value={formData.password} onChange={(e) => updateField('password', e.target.value)} aria-invalid={!!fieldErrors.password} className="bg-secondary border-border pr-10"/>
                      <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                      </button>
                    </div>
                    {fieldErrors.password && <p className="text-sm text-destructive">{fieldErrors.password}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm Password</label>
                    <Input type="password" placeholder="Confirm your password" value={formData.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)} aria-invalid={!!fieldErrors.confirmPassword} className="bg-secondary border-border"/>
                    {fieldErrors.confirmPassword && <p className="text-sm text-destructive">{fieldErrors.confirmPassword}</p>}
                  </div>
                </>) : (<div className="space-y-3">
                  {plans.map((plan) => (<label key={plan.id} className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${formData.plan === plan.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'}`}>
                      <div className="flex items-center gap-3">
                        <input type="radio" name="plan" value={plan.id} checked={formData.plan === plan.id} onChange={(e) => updateField('plan', e.target.value)} className="w-4 h-4 text-primary"/>
                        <span className="font-medium">{plan.name}</span>
                      </div>
                      <span className="text-primary font-semibold">₹{plan.price}</span>
                    </label>))}
                  {fieldErrors.plan && <p className="text-sm text-destructive">{fieldErrors.plan}</p>}
                </div>)}

              <div className="flex gap-3 pt-2">
                {step === 2 && (<Button type="button" variant="outline" className="flex-1" onClick={() => setStep(1)}>
                    Back
                  </Button>)}
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Creating account...' : step === 1 ? 'Continue' : 'Create Account'}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
