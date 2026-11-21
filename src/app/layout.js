import './globals.css';
import { AuthProvider } from '@/components/auth/AuthProvider.jsx';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icons/favicon-64x64.png', sizes: '64x64', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/icons/icon-152x152.png', sizes: '152x152', type: 'image/png' },
    ],
  },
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
    images: [{ url: '/icons/og-logo.png', width: 1200, height: 630, alt: 'OutPresence' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OutPresence',
    description: 'Turn footfall into reputation.',
    images: ['/icons/og-logo.png'],
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#12161f',
  width: 'device-width',
  initialScale: 1,
};

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
