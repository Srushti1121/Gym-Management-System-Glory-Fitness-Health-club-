'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
const navLinks = [
    { href: '/', label: 'Home' },
    { href: '#plans', label: 'Plans' },
    { href: '#trainers', label: 'Trainers' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#contact', label: 'Contact' },
];
export function Navbar({ brand }) {
    const [isOpen, setIsOpen] = useState(false);
    return (<nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/70 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-primary/30 bg-white/10 shadow-[0_0_32px_rgba(124,58,237,0.3)]">
              <Image src="/gloryfitnessimg.png" alt="Glory Fitness logo" width={44} height={44} className="h-10 w-10 object-contain"/>
            </span>
            <span className="font-bold text-xl tracking-tight">
              {brand?.name || 'Glory'} <span className="text-primary">{brand?.accent || 'Fitness'}</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (<Link key={link.href} href={link.href} className="text-sm font-medium text-white/80 hover:text-white transition-colors">
                {link.label}
              </Link>))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" asChild className="text-white">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Join Now</Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 rounded-md text-white hover:bg-primary/10" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
            {isOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className={cn('md:hidden overflow-hidden transition-all duration-300 ease-in-out', isOpen ? 'max-h-96' : 'max-h-0')}>
        <div className="px-4 py-4 space-y-3 bg-slate-950/95 border-b border-white/10">
          {navLinks.map((link) => (<Link key={link.href} href={link.href} className="block py-2 text-sm font-medium text-white/80 hover:text-white transition-colors" onClick={() => setIsOpen(false)}>
              {link.label}
            </Link>))}
          <div className="flex flex-col gap-2 pt-4 border-t border-border">
            <Button variant="ghost" asChild className="w-full justify-center text-white">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild className="w-full justify-center">
              <Link href="/signup">Join Now</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>);
}
