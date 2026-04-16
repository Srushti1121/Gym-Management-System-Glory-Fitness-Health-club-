'use client';
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatIndianPhone, getFirstError, validateEmail, validateName, validatePassword, validatePhone, validateRequired } from '@/lib/validation';
export default function AddTrainerPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', phone: '', specialization: ''
    });
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    function validateForm(data = formData) {
        const errors = {
            name: validateName(data.name, 'Full name'),
            email: validateEmail(data.email),
            password: validatePassword(data.password),
            phone: validatePhone(data.phone),
            specialization: validateRequired(data.specialization, 'Specialization'),
        };
        setFieldErrors(errors);
        return errors;
    }
    function updateField(field, value) {
        const nextData = { ...formData, [field]: value };
        setFormData(nextData);
        if (fieldErrors[field]) {
            validateForm(nextData);
        }
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const errors = validateForm();
        const firstError = getFirstError(errors);
        if (firstError) {
            setError(firstError);
            return;
        }
        setLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
            await setDoc(doc(db, 'users', userCredential.user.uid), {
                uid: userCredential.user.uid,
                name: formData.name,
                email: formData.email,
                phone: formData.phone ? formatIndianPhone(formData.phone) : '',
                specialization: formData.specialization,
                role: 'trainer',
                createdAt: new Date(),
            });
            setSuccess(`Trainer "${formData.name}" added successfully!`);
            setFormData({ name: '', email: '', password: '', phone: '', specialization: '' });
        }
        catch (err) {
            setError(err.message || 'Failed to add trainer.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="min-h-screen bg-background text-foreground p-8">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.push('/dashboard')} className="text-muted-foreground hover:text-foreground">
          ← Back
        </button>
        <h1 className="text-3xl font-bold text-primary">Add New Trainer</h1>
      </div>

      <Card className="max-w-md bg-card border-border">
        <CardHeader>
          <CardTitle>Trainer Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {success && <p className="text-green-500 text-sm">{success}</p>}
            {error && <p className="text-destructive text-sm">{error}</p>}

            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input placeholder="John Doe" value={formData.name} onChange={(e) => updateField('name', e.target.value)} aria-invalid={!!fieldErrors.name} className="bg-secondary border-border"/>
              {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input type="email" placeholder="trainer@email.com" value={formData.email} onChange={(e) => updateField('email', e.target.value)} aria-invalid={!!fieldErrors.email} className="bg-secondary border-border"/>
              {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input type="password" placeholder="Minimum 8 characters with upper/lowercase, number and symbol" value={formData.password} onChange={(e) => updateField('password', e.target.value)} aria-invalid={!!fieldErrors.password} className="bg-secondary border-border"/>
              {fieldErrors.password && <p className="text-sm text-destructive">{fieldErrors.password}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone (Optional)</label>
              <Input type="tel" placeholder="9226943001" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} aria-invalid={!!fieldErrors.phone} className="bg-secondary border-border"/>
              {fieldErrors.phone && <p className="text-sm text-destructive">{fieldErrors.phone}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Specialization</label>
              <Input placeholder="e.g. Yoga, Strength, Cardio" value={formData.specialization} onChange={(e) => updateField('specialization', e.target.value)} aria-invalid={!!fieldErrors.specialization} className="bg-secondary border-border"/>
              {fieldErrors.specialization && <p className="text-sm text-destructive">{fieldErrors.specialization}</p>}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => router.push('/dashboard')}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Adding...' : 'Add Trainer'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>);
}
