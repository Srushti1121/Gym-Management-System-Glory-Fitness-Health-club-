'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, Dumbbell, Bell, FileText, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard#requests', label: 'Pending Requests', icon: Users },
  { href: '/dashboard/members', label: 'Assign Trainer', icon: Dumbbell },
  { href: '/dashboard#announcements', label: 'Announcements', icon: Bell },
  { href: '/dashboard#revenue', label: 'Revenue', icon: FileText },
  { href: '/admin/trainers/add', label: 'Add Trainer', icon: Dumbbell },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { signOut } = useAuth()

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-sidebar border-r border-sidebar-border z-40">
      <div className="flex h-full flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold text-sidebar-foreground">Admin Panel</p>
              <p className="text-xs text-muted-foreground">Glory Fitness</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 pb-6">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link href={item.href} className={cn('flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors', isActive ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent')}>
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={async () => {
            await signOut()
            window.location.href = '/login'
          }}>
            <LogOut className="w-5 h-5" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  )
}
