'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, LayoutDashboard, Calendar, Utensils, Bell, User, LogOut, Menu, X, Users, UserCog, FileText, Image, BarChart3, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
const navItems = [
    // Member items
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['member', 'trainer', 'admin', 'pending'] },
    { href: '/dashboard/attendance', label: 'Attendance', icon: Calendar, roles: ['member'] },
    { href: '/dashboard/workout', label: 'Workout Plan', icon: Dumbbell, roles: ['member'] },
    { href: '/dashboard/diet', label: 'Diet Plan', icon: Utensils, roles: ['member'] },
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell, roles: ['member', 'trainer'] },
    { href: '/dashboard/profile', label: 'Profile', icon: User, roles: ['member', 'trainer', 'admin', 'pending'] },
    // Trainer items
    { href: '/dashboard/clients', label: 'My Clients', icon: Users, roles: ['trainer'] },
    { href: '/dashboard/schedule', label: 'Schedule', icon: Calendar, roles: ['trainer'] },
    { href: '/dashboard/workout-plans', label: 'Workout Plans', icon: ClipboardList, roles: ['trainer'] },
    { href: '/dashboard/diet-plans', label: 'Diet Plans', icon: Utensils, roles: ['trainer'] },
    // Admin items
    { href: '/dashboard/members', label: 'Members', icon: Users, roles: ['admin'] },
    { href: '/dashboard/trainers', label: 'Trainer', icon: UserCog, roles: ['admin'] },
    { href: '/dashboard/reports', label: 'Reports', icon: BarChart3, roles: ['admin'] },
];
export function DashboardSidebar() {
    const pathname = usePathname();
    const { userProfile, signOut } = useAuth();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const userRole = userProfile?.role || 'member';
    const filteredItems = navItems.filter(item => item.roles.includes(userRole));
    const roleLabels = {
        member: 'Member',
        trainer: 'Trainer',
        admin: 'Administrator',
        pending: 'Pending Approval',
    };
    return (<>
      {/* Mobile toggle button */}
      <button className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border" onClick={() => setIsMobileOpen(!isMobileOpen)} aria-label="Toggle sidebar">
        {isMobileOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
      </button>

      {/* Overlay */}
      {isMobileOpen && (<div className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={() => setIsMobileOpen(false)}/>)}

      {/* Sidebar */}
      <aside className={cn('fixed left-0 top-0 h-full w-64 bg-sidebar border-r border-sidebar-border z-40 transition-transform duration-300', 'lg:translate-x-0', isMobileOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link href="/" className="flex items-center gap-2">
              <Dumbbell className="h-8 w-8 text-primary"/>
              <span className="font-bold text-lg tracking-tight text-sidebar-foreground">
                Glory <span className="text-primary">Fitness</span>
              </span>
            </Link>
          </div>

          {/* User info */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary"/>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate text-sidebar-foreground">
                  {userProfile?.name || 'User'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {roleLabels[userRole]}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (<li key={`${item.href}-${item.label}`}>
                    <Link href={item.href} className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors', isActive
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent')} onClick={() => setIsMobileOpen(false)}>
                      <item.icon className="w-5 h-5 flex-shrink-0"/>
                      {item.label}
                    </Link>
                  </li>);
        })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border">
            <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={async () => {
            await signOut();
            window.location.href = '/';
        }}>
              <LogOut className="w-5 h-5"/>
              Logout
            </Button>
          </div>
        </div>
      </aside>
    </>);
}
