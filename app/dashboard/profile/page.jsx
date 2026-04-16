'use client';
import { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Mail, Phone, Calendar, Shield, Camera } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { formatIndianPhone, getFirstError, validateEmail, validateName, validatePhone } from '@/lib/validation';
export default function ProfilePage() {
    const { user, userProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: userProfile?.name || '',
        email: userProfile?.email || '',
        phone: userProfile?.phone || '',
    });

    const showMembershipDetails = userProfile?.role === 'member';
    const membershipStartDate = showMembershipDetails && userProfile?.membershipStartDate
        ? new Date(
            typeof userProfile.membershipStartDate?.toDate === 'function'
                ? userProfile.membershipStartDate.toDate()
                : userProfile.membershipStartDate
          )
        : null;
    const membershipEndDate = showMembershipDetails && userProfile?.membershipEndDate
        ? new Date(
            typeof userProfile.membershipEndDate?.toDate === 'function'
                ? userProfile.membershipEndDate.toDate()
                : userProfile.membershipEndDate
          )
        : null;
    const formattedEndDate = membershipEndDate
        ? membershipEndDate.toLocaleDateString(undefined, {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        : 'Not available';
    const remainingDays = membershipEndDate
        ? Math.max(0, Math.ceil((membershipEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : null;
    const isMembershipExpired = membershipEndDate ? remainingDays === 0 : false;
    const assignedTrainerName = userProfile?.assignedTrainerName?.trim() ? userProfile.assignedTrainerName : 'Not assigned yet';
    const membershipName = userProfile?.plan
        ? `${userProfile.plan.charAt(0).toUpperCase()}${userProfile.plan.slice(1)} Membership`
        : 'Standard Membership';
    const [fieldErrors, setFieldErrors] = useState({});
    const [saveMessage, setSaveMessage] = useState('');
    const [saveError, setSaveError] = useState('');
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        setFormData({
            name: userProfile?.name || '',
            email: userProfile?.email || '',
            phone: userProfile?.phone || '',
        });
    }, [userProfile]);
    function validateForm(data = formData) {
        const errors = {
            name: validateName(data.name, 'Full name'),
            email: validateEmail(data.email),
            phone: validatePhone(data.phone),
        };
        setFieldErrors(errors);
        return errors;
    }
    const handleSave = async () => {
        setSaveError('');
        setSaveMessage('');
        const errors = validateForm();
        const firstError = getFirstError(errors);
        if (firstError) {
            setSaveError(firstError);
            return;
        }
        if (!user?.uid) {
            setSaveError('Unable to save profile right now.');
            return;
        }
        if (formData.email.trim().toLowerCase() !== (userProfile?.email || '').trim().toLowerCase()) {
            setSaveError('Email updates are not supported here yet. Please keep your current login email.');
            return;
        }
        setSaving(true);
        try {
            await updateDoc(doc(db, 'users', user.uid), {
                name: formData.name.trim(),
                phone: formData.phone ? formatIndianPhone(formData.phone) : '',
            });
            setIsEditing(false);
            setSaveMessage('Profile updated successfully.');
        }
        catch {
            setSaveError('Unable to save your profile right now.');
        }
        finally {
            setSaving(false);
        }
    };
    return (<div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Profile Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account information and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="bg-card border-border lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-12 h-12 text-primary"/>
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <Camera className="w-4 h-4"/>
                </button>
              </div>
              <h2 className="mt-4 text-xl font-semibold">{userProfile?.name || 'User'}</h2>
              <p className="text-muted-foreground capitalize">{userProfile?.role || 'Member'}</p>
              
              <div className="w-full mt-6 space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <Mail className="w-5 h-5 text-muted-foreground"/>
                  <span className="text-sm truncate">{userProfile?.email || 'email@example.com'}</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <Phone className="w-5 h-5 text-muted-foreground"/>
                  <span className="text-sm">{userProfile?.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <Calendar className="w-5 h-5 text-muted-foreground"/>
                  <span className="text-sm">Account since Jan 2024</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </div>
              {!isEditing ? (<Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>) : (<div className="flex gap-2">
                  <Button variant="outline" onClick={() => {
                    setIsEditing(false);
                    setSaveError('');
                    setSaveMessage('');
                    setFieldErrors({});
                    setFormData({
                        name: userProfile?.name || '',
                        email: userProfile?.email || '',
                        phone: userProfile?.phone || '',
                    });
                }}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {saveError && <p className="text-sm text-destructive">{saveError}</p>}
              {saveMessage && <p className="text-sm text-green-500">{saveMessage}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} disabled={!isEditing} aria-invalid={!!fieldErrors.name} className="bg-secondary border-border"/>
                  {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} disabled={!isEditing} aria-invalid={!!fieldErrors.email} className="bg-secondary border-border"/>
                  {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} disabled={!isEditing} placeholder="Enter your phone number" aria-invalid={!!fieldErrors.phone} className="bg-secondary border-border"/>
                {fieldErrors.phone && <p className="text-sm text-destructive">{fieldErrors.phone}</p>}
              </div>

              {showMembershipDetails && (
                <div className="pt-4 border-t border-border">
                  <h3 className="font-medium mb-4">Membership Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Current Plan</p>
                      <p className="font-semibold text-primary">{membershipName}</p>
                    </div>
                    {membershipStartDate && (
                      <div className="p-4 rounded-lg bg-secondary/50">
                        <p className="text-sm text-muted-foreground">Started On</p>
                        <p className="font-semibold">{membershipStartDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                    )}
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Valid Until</p>
                      <p className="font-semibold">{formattedEndDate}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Days Remaining</p>
                      <p className={`font-semibold ${isMembershipExpired ? 'text-destructive' : ''}`}>{remainingDays !== null ? `${remainingDays} day${remainingDays === 1 ? '' : 's'}` : 'Not available'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="bg-card border-border lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary"/>
              Security Settings
            </CardTitle>
            <CardDescription>Manage your account security</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg bg-secondary/50">
                <h4 className="font-medium mb-2">Change Password</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Update your password regularly to keep your account secure.
                </p>
                <Button variant="outline">Change Password</Button>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <h4 className="font-medium mb-2">Two-Factor Authentication</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Add an extra layer of security to your account.
                </p>
                <Button variant="outline">Enable 2FA</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
