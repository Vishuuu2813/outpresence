import './globals.css';
import {
  Caveat,
  Cormorant_Garamond,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from 'next/font/google';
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
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-playfair',
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});
const space = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-space',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-cormorant',
});
const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-outfit',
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
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable} ${caveat.variable} ${playfair.variable} ${jakarta.variable} ${space.variable} ${cormorant.variable} ${outfit.variable}`}
    >
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
