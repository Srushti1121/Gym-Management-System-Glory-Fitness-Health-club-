'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/lib/auth-context';
import { getFirstError, validateEmail, validateRequired } from '@/lib/validation';
const roleOptions = [
    { value: 'member', label: 'Member', description: 'Access your fitness dashboard and membership details.' },
    { value: 'trainer', label: 'Trainer', description: 'Manage members, sessions, and assigned training work.' },
    { value: 'admin', label: 'Admin', description: 'Open the admin panel for gym operations and reports.' },
];
export default function LoginPage() {
    const router = useRouter();
    const { signIn, signOut } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState('member');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    function validateForm(data = { email, password, selectedRole }) {
        const errors = {
            email: validateEmail(data.email),
            password: validateRequired(data.password, 'Password'),
            selectedRole: validateRequired(data.selectedRole, 'Role'),
        };
        setFieldErrors(errors);
        return errors;
    }
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        const errors = validateForm();
        const firstError = getFirstError(errors);
        if (firstError) {
            setError(firstError);
            return;
        }
        setLoading(true);
        try {
            const role = await signIn(email, password);
            if (role === 'pending') {
                router.push('/dashboard');
                return;
            }
            if (role !== selectedRole) {
                await signOut();
                setError(`This account is registered as ${role}. Please choose the correct login option.`);
                return;
            }
            if (role === 'admin')
                router.push('/dashboard');
            else if (role === 'trainer')
                router.push('/trainer/dashboard');
            else
                router.push('/dashboard');
        }
        catch {
            setError('Invalid email or password.');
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
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              {error && (<div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  {error}
                </div>)}

              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input type="email" placeholder="your@email.com" value={email} onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email)
                    validateForm({ email: e.target.value, password, selectedRole });
            }} aria-invalid={!!fieldErrors.email} className="bg-secondary border-border"/>
                {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Password</label>
                <Input type="password" placeholder="Your password" value={password} onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password)
                    validateForm({ email, password: e.target.value, selectedRole });
            }} aria-invalid={!!fieldErrors.password} className="bg-secondary border-border"/>
                {fieldErrors.password && <p className="text-sm text-destructive">{fieldErrors.password}</p>}
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium">Login As</label>
                <RadioGroup value={selectedRole} onValueChange={(value) => {
                setSelectedRole(value);
                if (fieldErrors.selectedRole)
                    validateForm({ email, password, selectedRole: value });
            }} className="gap-2">
                  {roleOptions.map((option) => (<label key={option.value} htmlFor={`role-${option.value}`} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-secondary/40 p-3 transition-colors hover:border-primary/50">
                      <RadioGroupItem id={`role-${option.value}`} value={option.value} className="mt-1"/>
                      <div>
                        <div className="font-medium">{option.label}</div>
                        <div className="text-sm text-muted-foreground">{option.description}</div>
                      </div>
                    </label>))}
                </RadioGroup>
                {fieldErrors.selectedRole && <p className="text-sm text-destructive">{fieldErrors.selectedRole}</p>}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/signup" className="text-primary hover:underline font-medium">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
