'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Users, LogOut } from 'lucide-react';
export default function TrainerDashboard() {
    const { userProfile, signOut } = useAuth();
    const [members, setMembers] = useState([]);
    const router = useRouter();
    useEffect(() => {
        if (userProfile && userProfile.role !== 'trainer') {
            router.push('/dashboard');
        }
    }, [userProfile]);
    useEffect(() => {
        const fetchMembers = async () => {
            const q = query(collection(db, 'users'), where('role', '==', 'member'));
            const snapshot = await getDocs(q);
            setMembers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        };
        fetchMembers();
    }, []);
    const handleLogout = async () => {
        await signOut();
        router.push('/login');
    };
    return (<div className="min-h-screen bg-background text-foreground p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Trainer Dashboard</h1>
          <p className="text-muted-foreground">Welcome, {userProfile?.name}</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 bg-destructive text-white px-4 py-2 rounded-lg">
          <LogOut className="w-4 h-4"/> Logout
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4 mb-8 max-w-xs">
        <Users className="w-8 h-8 text-primary"/>
        <div>
          <p className="text-muted-foreground text-sm">Total Members</p>
          <p className="text-2xl font-bold">{members.length}</p>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-3">Members</h2>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-secondary">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Plan</th>
              <th className="p-4">Phone</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (<tr><td colSpan={4} className="p-4 text-center text-muted-foreground">No members yet</td></tr>) : members.map((m) => (<tr key={m.id} className="border-t border-border">
                <td className="p-4">{m.name}</td>
                <td className="p-4">{m.email}</td>
                <td className="p-4 capitalize">{m.plan || '—'}</td>
                <td className="p-4">{m.phone || '—'}</td>
              </tr>))}
          </tbody>
        </table>
      </div>
    </div>);
}
