'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plus, Send } from 'lucide-react';
import { addDoc, collection, doc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import {
  approveTrainerChangeRequest,
  fetchTrainerChangeRequests,
  fetchUsersByRole,
  rejectTrainerChangeRequest,
  sendBulkNotifications,
  sendNotification,
} from '@/lib/dashboard-data';
import { formatIndianPhone, getFirstError, validateEmail, validateName, validatePhone, validatePlan, validateRequired } from '@/lib/validation';

const planOptions = ['basic', 'standard', 'premium'];

function getDateFromValue(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getMembershipEndDateString(days = 30) {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + days);
  return expiry.toISOString().split('T')[0];
}

function isSameISODate(first, second) {
  return String(first || '').split('T')[0] === String(second || '').split('T')[0];
}

function isExpiringToday(member) {
  const expiryDate = getDateFromValue(member.membershipEndDate);
  if (!expiryDate) return false;
  const today = new Date();
  return (
    expiryDate.getFullYear() === today.getFullYear() &&
    expiryDate.getMonth() === today.getMonth() &&
    expiryDate.getDate() === today.getDate()
  );
}

function getMemberStatus(member) {
  if (member.paymentStatus !== 'paid') return 'unpaid';
  const expiryDate = getDateFromValue(member.membershipEndDate);
  if (!expiryDate) return 'pending';
  const now = new Date();
  const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'expired';
  if (diffDays <= 3) return 'expiring';
  return 'active';
}

function getStatusColor(status) {
  switch (status) {
    case 'active':
      return 'bg-green-500/10 text-green-500';
    case 'expiring':
      return 'bg-yellow-500/10 text-yellow-500';
    case 'expired':
      return 'bg-red-500/10 text-red-500';
    case 'unpaid':
      return 'bg-red-500/10 text-red-500';
    case 'pending':
      return 'bg-secondary text-muted-foreground';
    default:
      return 'bg-secondary text-muted-foreground';
  }
}

export default function MembersPage() {
  const { userProfile } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [approvalSelections, setApprovalSelections] = useState({});
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [alertScope, setAlertScope] = useState('all');
  const [pageMessage, setPageMessage] = useState('');
  const [pageError, setPageError] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    plan: 'standard',
    assignedTrainerId: '',
    membershipEndDate: getMembershipEndDateString(),
    paymentStatus: 'unpaid',
  });

  async function loadData() {
    const [memberData, trainerData, requestData] = await Promise.all([
      fetchUsersByRole('member'),
      fetchUsersByRole('trainer'),
      fetchTrainerChangeRequests(),
    ]);
    setMembers(memberData);
    setTrainers(trainerData);
    setRequests(requestData);
    setApprovalSelections((current) => {
      const nextSelections = { ...current };

      requestData.forEach((item) => {
        if (!nextSelections[item.id]) {
          nextSelections[item.id] = item.requestedTrainerId || '';
        }
      });

      return nextSelections;
    });
    await notifyExpiringMembers(memberData);
  }

  useEffect(() => {
    if (!userProfile) return;

    if (userProfile.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    setIsAuthorized(true);
  }, [userProfile, router]);

  useEffect(() => {
    if (!isAuthorized) return;
    loadData();
  }, [isAuthorized]);

  useEffect(() => {
    if (isAddOpen) {
      setMemberForm((current) => ({
        ...current,
        membershipEndDate: getMembershipEndDateString(),
      }));
    }
  }, [isAddOpen]);

  const filteredMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          member.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.email?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [members, searchQuery]
  );

  async function handleAddMember() {
    setPageError('');
    setPageMessage('');

    const errors = {
      name: validateName(memberForm.name, 'Full name'),
      email: validateEmail(memberForm.email),
      phone: validatePhone(memberForm.phone),
      plan: validatePlan(memberForm.plan),
      trainer: validateRequired(memberForm.assignedTrainerId, 'Assigned trainer'),
      membershipEndDate: validateRequired(memberForm.membershipEndDate, 'Membership end date'),
    };

    const firstError = getFirstError(errors);
    if (firstError) {
      setPageError(firstError);
      return;
    }

    const memberId = doc(collection(db, 'users')).id;
    const trainer = trainers.find((item) => item.id === memberForm.assignedTrainerId);

    const membershipStartDate = new Date().toISOString().split('T')[0];
    const membershipDurationDays = 30;
    const membershipEndDate = new Date();
    membershipEndDate.setDate(membershipEndDate.getDate() + membershipDurationDays);
    const membershipEndDateString = membershipEndDate.toISOString().split('T')[0];

    await setDoc(doc(db, 'users', memberId), {
      uid: memberId,
      role: 'member',
      name: memberForm.name.trim(),
      email: memberForm.email.trim().toLowerCase(),
      phone: formatIndianPhone(memberForm.phone),
      plan: memberForm.plan,
      assignedTrainerId: trainer?.id || '',
      assignedTrainerName: trainer?.name || '',
      membershipStartDate: memberForm.paymentStatus === 'paid' ? membershipStartDate : '',
      membershipDurationDays: memberForm.paymentStatus === 'paid' ? membershipDurationDays : 0,
      membershipEndDate: memberForm.paymentStatus === 'paid' ? membershipEndDateString : memberForm.membershipEndDate,
      paymentStatus: memberForm.paymentStatus,
      createdAt: serverTimestamp(),
    });

    await sendNotification({
      title: 'Trainer Assigned',
      message: `Admin has assigned ${trainer?.name || 'a trainer'} to your membership.`,
      type: 'announcement',
      createdByUid: 'admin',
      createdByRole: 'admin',
      memberUid: memberId,
      memberName: memberForm.name.trim(),
    });

    setMemberForm({
      name: '',
      email: '',
      phone: '',
      plan: 'standard',
      assignedTrainerId: '',
      membershipEndDate: getMembershipEndDateString(),
      paymentStatus: 'unpaid',
    });
    setIsAddOpen(false);
    setPageMessage('Member added successfully.');
    await loadData();
  }

  async function assignTrainer(member, trainerId) {
    const trainer = trainers.find((item) => item.id === trainerId);
    if (!trainer) return;

    await updateDoc(doc(db, 'users', member.id), {
      assignedTrainerId: trainer.id,
      assignedTrainerName: trainer.name,
      updatedAt: serverTimestamp(),
    });

    await sendNotification({
      title: 'Trainer Assignment Updated',
      message: `Your assigned trainer is now ${trainer.name}.`,
      type: 'announcement',
      createdByUid: 'admin',
      createdByRole: 'admin',
      memberUid: member.uid || member.id,
      memberName: member.name,
    });

    setPageMessage(`Trainer updated for ${member.name}.`);
    await loadData();
  }

  async function updatePaymentStatus(member, paymentStatus) {
    const updates = {
      paymentStatus,
      updatedAt: serverTimestamp(),
    };

    if (paymentStatus === 'paid') {
      const membershipStartDate = new Date().toISOString().split('T')[0];
      const membershipDurationDays = 30;
      const membershipEndDate = new Date();
      membershipEndDate.setDate(membershipEndDate.getDate() + membershipDurationDays);
      updates.membershipStartDate = membershipStartDate;
      updates.membershipDurationDays = membershipDurationDays;
      updates.membershipEndDate = membershipEndDate.toISOString().split('T')[0];
      updates.membershipStatus = 'active';
    }

    await updateDoc(doc(db, 'users', member.id), updates);

    if (paymentStatus === 'paid') {
      await sendNotification({
        title: 'Payment Received',
        message: 'Thank you for payment. Your membership is now active for 30 days.',
        type: 'announcement',
        createdByUid: 'admin',
        createdByRole: 'admin',
        memberUid: member.uid || member.id,
        memberName: member.name,
      });
    }

    setPageMessage(`${member.name}'s payment status updated to ${paymentStatus}.`);
    await loadData();
  }


  async function notifyExpiringMembers(memberData) {
    const reminders = [
      { daysBefore: 3, title: 'Membership Expiry Reminder', message: 'Your membership expires in 3 days. Please renew to avoid interruption.' },
      { daysBefore: 1, title: 'Membership Expiry Tomorrow', message: 'Your membership expires tomorrow. Please renew or contact admin to continue access.' },
      { daysBefore: 0, title: 'Membership Expiry Today', message: 'Your membership expires today. Please renew or contact admin to continue access.' },
    ];

    const remindersToSend = [];

    const now = new Date();
    memberData.forEach((member) => {
      if (member.paymentStatus !== 'paid') return;
      const expiryDate = getDateFromValue(member.membershipEndDate);
      if (!expiryDate) return;
      const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      reminders.forEach((reminder) => {
        if (diffDays !== reminder.daysBefore) return;
        const markerField = `expiryReminderSentForDate${reminder.daysBefore}`;
        if (member[markerField] === member.membershipEndDate) return;
        remindersToSend.push({ member, reminder, markerField });
      });
    });

    if (remindersToSend.length === 0) {
      return;
    }

    await Promise.all(
      remindersToSend.map(async ({ member, reminder, markerField }) => {
        await sendNotification({
          title: reminder.title,
          message: reminder.message,
          type: 'warning',
          createdByUid: 'admin',
          createdByRole: 'admin',
          memberUid: member.uid || member.id,
          memberName: member.name || member.email || 'Member',
        });

        await updateDoc(doc(db, 'users', member.id), {
          [markerField]: member.membershipEndDate,
          updatedAt: serverTimestamp(),
        });
      })
    );
  }

  async function deleteMember(member) {
    if (!isAuthorized) {
      setPageError('You are not authorized to delete members.');
      return;
    }

    const confirmed = window.confirm(`Delete ${member.name || member.email}? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await updateDoc(doc(db, 'users', member.id), {
        role: 'deleted',
        assignedTrainerId: '',
        assignedTrainerName: '',
        updatedAt: serverTimestamp(),
      });
      setPageMessage(`${member.name || member.email} has been removed.`);
      await loadData();
    } catch (error) {
      setPageError('Unable to remove member. Please try again.');
    }
  }

  async function sendHolidayAlert() {
    setPageError('');
    setPageMessage('');

    const firstError = getFirstError({
      title: validateRequired(noticeTitle, 'Alert title'),
      message: validateRequired(noticeMessage, 'Alert message'),
    });

    if (firstError) {
      setPageError(firstError);
      return;
    }

    const recipients =
      alertScope === 'trainers'
        ? trainers
        : alertScope === 'members'
        ? members
        : [...members, ...trainers];

    if (recipients.length === 0) {
      setPageError('No recipients found for the selected audience.');
      return;
    }

    await sendBulkNotifications({
      members: recipients,
      title: noticeTitle.trim(),
      message: noticeMessage.trim(),
      type: 'holiday',
      createdByUid: 'admin',
      createdByRole: 'admin',
      targetScope: alertScope === 'all' ? 'all' : alertScope === 'trainers' ? 'trainer' : 'member',
    });

    setNoticeTitle('');
    setNoticeMessage('');
    setPageMessage(
      alertScope === 'trainers'
        ? 'Alert sent to all trainers.'
        : alertScope === 'members'
        ? 'Alert sent to all members.'
        : 'Alert sent to all members and trainers.'
    );
  }

  async function sendExpiryNotice(member) {
    await sendNotification({
      title: 'Membership Expiry Reminder',
      message: 'Your membership plan is going to expire soon. Please renew or update it with the admin.',
      type: 'warning',
      createdByUid: 'admin',
      createdByRole: 'admin',
      memberUid: member.uid || member.id,
      memberName: member.name,
    });

    setPageMessage(`Expiry reminder sent to ${member.name}.`);
  }

  async function handleApprove(requestItem) {
    const selectedTrainerId = approvalSelections[requestItem.id] || requestItem.requestedTrainerId;
    const trainer = trainers.find((item) => item.id === selectedTrainerId);
    if (!trainer) {
      setPageError('Select a trainer before approving this request.');
      return;
    }

    await approveTrainerChangeRequest(requestItem, trainer);
    await sendNotification({
      title: 'Trainer Change Approved',
      message: `Your trainer change request has been approved. Your new trainer is ${trainer.name}.`,
      type: 'announcement',
      createdByUid: 'admin',
      createdByRole: 'admin',
      memberUid: requestItem.memberUid,
      memberName: requestItem.memberName,
    });

    setPageMessage(`Approved trainer change for ${requestItem.memberName}.`);
    await loadData();
  }

  async function handleReject(requestItem) {
    await rejectTrainerChangeRequest(requestItem.id);
    await sendNotification({
      title: 'Trainer Change Request Rejected',
      message: 'Your trainer change request was reviewed by admin and was not approved at this time.',
      type: 'info',
      createdByUid: 'admin',
      createdByRole: 'admin',
      memberUid: requestItem.memberUid,
      memberName: requestItem.memberName,
    });

    setPageMessage(`Rejected trainer change for ${requestItem.memberName}.`);
    await loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Members Management</h1>
          <p className="text-muted-foreground mt-1">
            Assign trainers, send alerts, and manage trainer change approvals.
          </p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Member</DialogTitle>
              <DialogDescription>Register a new member and assign a trainer immediately.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} className="bg-secondary border-border" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone</label>
                  <Input value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} placeholder="9226943001" className="bg-secondary border-border" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input type="email" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} className="bg-secondary border-border" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Plan</label>
                  <select
                    value={memberForm.plan}
                    onChange={(e) =>
                      setMemberForm((current) => ({
                        ...current,
                        plan: e.target.value,
                        membershipEndDate: getMembershipEndDateString(),
                      }))
                    }
                    className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
                  >
                    {planOptions.map((plan) => (
                      <option key={plan} value={plan}>
                        {plan.charAt(0).toUpperCase() + plan.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Assign Trainer</label>
                  <select value={memberForm.assignedTrainerId} onChange={(e) => setMemberForm({ ...memberForm, assignedTrainerId: e.target.value })} className="w-full rounded-lg border border-border bg-secondary px-3 py-2">
                    <option value="">Select trainer</option>
                    {trainers.map((trainer) => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Membership End Date</label>
                <div className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-muted-foreground">
                  {memberForm.membershipEndDate || getMembershipEndDateString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  This is auto-calculated as a 30-day plan from the date of member registration.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Status</label>
                <select value={memberForm.paymentStatus} onChange={(e) => setMemberForm({ ...memberForm, paymentStatus: e.target.value })} className="w-full rounded-lg border border-border bg-secondary px-3 py-2">
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleAddMember}>
                  Add Member
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {pageError && <p className="text-sm text-destructive">{pageError}</p>}
      {pageMessage && <p className="text-sm text-green-500">{pageMessage}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Broadcast Alert</CardTitle>
            <CardDescription>Example: Tomorrow is holiday, gym will remain closed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Send To</label>
              <select
                value={alertScope}
                onChange={(e) => setAlertScope(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
              >
                <option value="all">All Members & Trainers</option>
                <option value="members">All Members</option>
                <option value="trainers">All Trainers</option>
              </select>
            </div>
            <Input
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              placeholder="Alert title"
              className="bg-secondary border-border"
            />
            <textarea
              value={noticeMessage}
              onChange={(e) => setNoticeMessage(e.target.value)}
              rows={4}
              placeholder="Write the alert message for selected recipients."
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2"
            />
            <Button className="gap-2" onClick={sendHolidayAlert}>
              <Send className="w-4 h-4" />
              {alertScope === 'trainers'
                ? 'Send Alert To Trainers'
                : alertScope === 'members'
                ? 'Send Alert To Members'
                : 'Send Alert To Everyone'}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Pending Trainer Change Requests</CardTitle>
            <CardDescription>Member requests require admin approval before trainer is changed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {requests.filter((item) => item.status === 'pending').length === 0 && (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No pending trainer change requests.
              </div>
            )}

            {requests
              .filter((item) => item.status === 'pending')
              .map((item) => (
                <div key={item.id} className="rounded-lg bg-secondary/50 p-4">
                  <p className="font-medium">{item.memberName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Current trainer: {item.currentTrainerName || 'Not assigned'}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{item.reason}</p>
                  <div className="mt-4">
                    <select
                      value={approvalSelections[item.id] || ''}
                      onChange={(e) =>
                        setApprovalSelections((current) => ({
                          ...current,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2"
                    >
                      <option value="">Select trainer for approval</option>
                      {trainers.map((trainer) => (
                        <option key={trainer.id} value={trainer.id}>
                          {trainer.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" onClick={() => handleApprove(item)}>
                      Approve
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleReject(item)}>
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search members..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-secondary border-border"
        />
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>All Members</CardTitle>
          <CardDescription>Assign trainers initially and send plan expiry reminders.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {filteredMembers.map((member) => {
            const status = getMemberStatus(member);

            return (
              <div key={member.id} className="rounded-xl border border-border bg-secondary/30 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-primary/10 px-2 py-1 text-primary capitalize">
                        {member.plan || 'basic'}
                      </span>
                      <span className={`rounded-full px-2 py-1 ${getStatusColor(status)}`}>{status}</span>
                      <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">
                        Trainer: {member.assignedTrainerName || 'Not assigned'}
                      </span>
                      {member.membershipStartDate && (
                        <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">
                          Started {getDateFromValue(member.membershipStartDate)?.toLocaleDateString()}
                        </span>
                      )}
                      <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">
                        Valid till {getDateFromValue(member.membershipEndDate)?.toLocaleDateString() || 'unknown'}
                      </span>
                      <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">
                        Duration {member.membershipDurationDays || 30} days
                      </span>
                      <span className={`rounded-full px-2 py-1 ${member.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {member.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 lg:w-[420px]">
                    <select
                      value={member.assignedTrainerId || ''}
                      onChange={(e) => assignTrainer(member, e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2"
                    >
                      <option value="">Assign trainer</option>
                      {trainers.map((trainer) => (
                        <option key={trainer.id} value={trainer.id}>
                          {trainer.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button variant="outline" className="flex-1" onClick={() => sendExpiryNotice(member)}>
                        Send Expiry Alert
                      </Button>
                      {member.paymentStatus !== 'paid' && (
                        <Button variant="default" className="flex-1" onClick={() => updatePaymentStatus(member, 'paid')}>
                          Mark Paid
                        </Button>
                      )}
                      <Button variant="destructive" className="flex-1" onClick={() => deleteMember(member)}>
                        Remove Member
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredMembers.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
              No members found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
