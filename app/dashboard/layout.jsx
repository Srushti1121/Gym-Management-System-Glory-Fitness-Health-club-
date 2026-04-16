'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { DashboardSidebar } from '@/components/dashboard/sidebar';
import { Spinner } from '@/components/ui/spinner';
export default function DashboardLayout({ children, }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);
    if (loading) {
        return (<div className="min-h-screen flex items-center justify-center">
        <Spinner className="w-8 h-8 text-primary"/>
      </div>);
    }
    if (!user) {
        return null;
    }
    return (<div className="min-h-screen bg-background">
      <DashboardSidebar />
      <main className="lg:ml-64 min-h-screen p-6 pt-16 lg:pt-6">
        {children}
      </main>
    </div>);
}
