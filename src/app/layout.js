import './globals.css';
import { AuthProvider } from '@/components/auth/AuthProvider.jsx';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'OutPresence - Turn footfall into reputation',
    template: '%s | OutPresence',
  },
  description:
    'OutPresence is the reputation layer for local businesses: a dynamic public profile, an AI review assistant, and QR/NFC assets that turn every visitor into a 5-star review.',
  keywords: [
    'OutPresence',
    'review assistant',
    'google reviews',
    'local business reputation',
    'QR code reviews',
    'NFC review card',
  ],
  openGraph: {
    type: 'website',
    siteName: 'OutPresence',
    title: 'OutPresence - Turn footfall into reputation',
    description:
      'Dynamic public profiles, an AI review assistant, and printable QR/NFC assets for local businesses.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OutPresence',
    description: 'Turn footfall into reputation.',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#12161f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
