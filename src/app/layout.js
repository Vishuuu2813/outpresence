import './globals.css';
import { Caveat, Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/components/auth/AuthProvider.jsx';

// Self-hosted at build time: no render-blocking request to fonts.googleapis.com.
const sans = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });
const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-display',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
});
const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-caveat',
});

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
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable} ${caveat.variable}`}>
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
