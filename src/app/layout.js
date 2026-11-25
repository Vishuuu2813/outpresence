import './globals.css';
import { AuthProvider } from '@/components/auth/AuthProvider.jsx';
import { FontLoader } from '@/components/ui/FontLoader.jsx';
import { resolvePublicOrigin } from '@/lib/env.js';

const siteOrigin = resolvePublicOrigin();

export const metadata = {
  metadataBase: new URL(siteOrigin),
  manifest: '/manifest.webmanifest',
  applicationName: 'OutPresence',
  referrer: 'origin-when-cross-origin',
  authors: [{ name: 'OutPresence', url: siteOrigin }],
  creator: 'OutPresence',
  publisher: 'OutPresence',
  category: 'Business Software',
  alternates: {
    canonical: '/',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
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
    default: 'OutPresence - AI Google Review Software, QR Stands & NFC Cards',
    template: '%s - OutPresence',
  },
  description:
    'Turn walk-in customers into 5-star Google reviews in seconds with custom QR stands, NFC tap cards, AI review drafts, live business pages, and local SEO.',
  keywords: [
    'OutPresence',
    'Google review software',
    'AI Google review generator',
    'Google review management software',
    'QR code review stand',
    'NFC Google review cards',
    'Google review standee',
    'acrylic QR stand for Google reviews',
    'NFC tap card for local business',
    'local SEO reputation management',
    'Google Business Profile reviews tool',
    'AI Google review reply generator',
    'customer feedback QR system',
    'digital business mini-site',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'OutPresence',
    title: 'OutPresence - AI Google Review Software, QR Stands & NFC Cards',
    description:
      'Turn walk-in customers into 5-star Google reviews in seconds with custom QR stands, NFC tap cards, AI review drafts, and live Google Business analytics.',
    images: [
      {
        url: '/icons/og-logo.png',
        width: 1200,
        height: 630,
        alt: 'OutPresence - AI Google Review Software, QR Stands & NFC Tap Cards',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OutPresence - AI Google Review Software, QR Stands & NFC Cards',
    description:
      'Custom QR stands, NFC tap cards, AI review drafting, and live local SEO business pages that boost 5-star Google reviews.',
    images: ['/icons/og-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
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
        <FontLoader />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
