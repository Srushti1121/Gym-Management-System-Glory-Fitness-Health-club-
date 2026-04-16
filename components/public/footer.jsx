import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '#plans', label: 'Membership' },
    { href: '#trainers', label: 'Trainers' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#contact', label: 'Contact' },
];
const legalLinks = [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/refund', label: 'Refund Policy' },
];
const socialIconMap = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
};
export function Footer({ brand, contact, socials = [] }) {
    return (<footer className="bg-secondary/50 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-primary/30 bg-black/70 shadow-[0_0_24px_rgba(255,119,0,0.16)]">
                <Image src="/gloryfitnessimg.png" alt="Glory Fitness logo" width={48} height={48} className="h-11 w-11 object-contain"/>
              </span>
              <span className="font-bold text-xl tracking-tight">
                {brand?.name || 'Glory'} <span className="text-primary">{brand?.accent || 'Fitness'}</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              {brand?.description}
            </p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>{contact?.address}</p>
              <p>Owner: {contact?.displayPhone}</p>
            </div>
            <div className="flex gap-4 mt-6">
              {socials.map((social, index) => {
            const SocialIcon = socialIconMap[social.icon] || Facebook;
            return (<a key={index} href={social.href} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors" aria-label={social.label}>
                    <SocialIcon className="w-5 h-5"/>
                  </a>);
        })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (<li key={index}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-3">
              {legalLinks.map((link, index) => (<li key={index}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Glory Fitness Gym. All rights reserved.
          </p>
        </div>
      </div>
    </footer>);
}
