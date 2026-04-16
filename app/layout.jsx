import { Analytics } from '@vercel/analytics/next';
import { AuthProvider } from '@/lib/auth-context';
import './globals.css';
export const metadata = {
    title: 'Glory Fitness Gym - Transform Your Body, Transform Your Life',
    description: 'Join Glory Fitness Gym for world-class training facilities, certified trainers, personalized workout plans, and achieve your fitness goals.',
    keywords: ['gym', 'fitness', 'workout', 'training', 'health', 'Glory Fitness'],
    icons: {
        icon: [
            {
                url: '/icon-light-32x32.png',
                media: '(prefers-color-scheme: light)',
            },
            {
                url: '/icon-dark-32x32.png',
                media: '(prefers-color-scheme: dark)',
            },
            {
                url: '/icon.svg',
                type: 'image/svg+xml',
            },
        ],
        shortcut: '/icon.svg',
        apple: '/apple-icon.png',
    },
};
export default function RootLayout({ children, }) {
    return (<html lang="en" className="dark">
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>);
}
