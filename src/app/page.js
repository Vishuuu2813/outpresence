import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Layers,
  MessageSquareHeart,
  Nfc,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ENV } from '@/lib/env.js';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';
import { HeroPresenceSimulator, LandingHeader } from '@/components/landing/LandingInteractive.jsx';

export const metadata = {
  title: {
    absolute: 'OutPresence — AI Google Review Software, Smart QR Stands & NFC Tap Cards',
  },
  description:
    'Boost local rankings and turn walk-in customers into verified 5-star Google reviews in under 30 seconds with OutPresence QR stands, NFC tap cards, AI review drafting, and live Google Places analytics.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'OutPresence',
    title: 'OutPresence — AI Google Review Software, Smart QR Stands & NFC Tap Cards',
    description:
      'Boost local SEO and turn walk-in customers into 5-star Google reviews in under 30 seconds with smart QR stands, NFC cards, and AI review workflows.',
    images: [{ url: '/icons/og-logo.png', width: 1200, height: 630, alt: 'OutPresence Platform' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OutPresence — AI Google Review Software, Smart QR Stands & NFC Tap Cards',
    description:
      'Custom QR acrylic stands, Web NFC tap cards, AI review drafting, and Google Places analytics for local businesses.',
    images: ['/icons/og-logo.png'],
  },
};

const FAQS = [
  {
    q: 'How does OutPresence help local businesses get more 5-star Google reviews?',
    a: 'Customers simply tap an NFC card or scan the QR stand at your counter, select a couple of highlights they enjoyed, copy an AI-crafted personal review draft, and post straight to Google Maps in under 30 seconds.',
  },
  {
    q: 'Do printed QR stands and NFC tap cards expire if business details change?',
    a: 'No. Every stand and NFC card uses a permanent hardware route paired to your OutPresence profile, so hours, menus, branding, and destination links update live without reprinting.',
  },
  {
    q: 'Can we design custom stands with our client’s brand logo first and assign QR codes later?',
    a: 'Yes. The built-in Card Studio lets you upload logos with 1-click background removal, generate full-bleed print backgrounds from AI prompts, preview 3D mockups, export A4 bulk print PDFs, and assign physical QR IDs afterward.',
  },
  {
    q: 'Does OutPresence sync Google Places ratings and draft owner replies?',
    a: 'Yes. Connect a Google Place ID to display verified ratings and recent customer reviews live on your public profile, and generate empathetic AI replies inside your dashboard.',
  },
];

function homeJsonLd() {
  const origin = ENV.APP_URL.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'OutPresence',
        url: origin,
        logo: `${origin}/icons/icon-512x512.png`,
        description:
          'Local reputation infrastructure combining custom QR stands, NFC tap cards, AI Google review drafting, and multi-tenant analytics.',
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: 'OutPresence',
        publisher: { '@id': `${origin}/#organization` },
        inLanguage: 'en',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'OutPresence',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, Android Chrome Web NFC, iOS',
        url: origin,
        publisher: { '@id': `${origin}/#organization` },
        description:
          'AI Google review management software with custom QR acrylic stands, Web NFC tap card writer, public business profiles, and real-time conversion analytics.',
        featureList: [
          'AI Customer Google Review Assistant',
          'Custom 4x6 Stand & CR80 PVC Card Studio with Logo Background Remover',
          'Permanent Bulk QR Registry & Android Chrome Web NFC Tag Writer',
          'Live Google Places Sync & AI Owner Reply Generator',
          '3D Table Stand Mockup Preview & A4 Print Sheet PDF Export',
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };
}

const PLATFORM_CARDS = [
  {
    icon: QrCode,
    title: 'Dynamic Public Profiles & QR Routing',
    body: 'Publish hours, contact actions, offers, and live Google Places reviews at /p/your-slug with permanent hardware IDs that never expire even if a business rebrands.',
    tag: 'Permanent Links',
  },
  {
    icon: Sparkles,
    title: 'AI Customer Review Drafts & Owner Replies',
    body: 'Guests tap what they loved and receive a natural, copy-ready Google review in seconds. Owners generate thoughtful replies directly inside their dashboard.',
    tag: '30-Second Flow',
  },
  {
    icon: Layers,
    title: 'Custom Stand & PVC Card Studio',
    body: 'Upload client logos with 1-click background removal, generate full-bleed print artwork from custom prompts, inspect 3D table mockups, and export 300 DPI or A4 print sheets.',
    tag: 'Print Ready',
  },
  {
    icon: Nfc,
    title: 'Web NFC Direct Tag Writer & Funnel Analytics',
    body: 'Write /r/slug links straight onto blank NFC stickers from Chrome on Android, and track scans, NFC taps, WhatsApp clicks, and Google conversions per asset.',
    tag: 'Live Telemetry',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Create Business Profile',
    body: 'Add business details, Google Place ID, social links, and contact info once.',
  },
  {
    step: '02',
    title: 'Design with Logo & AI Prompt',
    body: 'Craft custom 4×6 acrylic stands or CR80 PVC tap cards in Card Studio.',
  },
  {
    step: '03',
    title: 'Assign QR & Write NFC',
    body: 'Bind physical QR inventory IDs and program blank NFC tags directly in the browser.',
  },
  {
    step: '04',
    title: 'Collect & Reply on Autopilot',
    body: 'Customers leave verified 5★ Google reviews in seconds while owners respond fast.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()) }}
      />
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative border-b border-ink-100 bg-gradient-to-b from-[#f8fafc] via-white to-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-12 lg:py-24">
          <div className="op-animate-in" style={{ animationDelay: '20ms' }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3.5 py-1 text-xs font-semibold text-ink-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Physical-to-digital reputation platform
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink-900 sm:text-5xl lg:text-[54px]">
              Turn every counter visit into verified Google trust.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-[17px]">
              OutPresence pairs custom QR stands and NFC tap cards with an AI review assistant and
              real-time analytics — so happy customers publish authentic reviews before they even
              walk out the door.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-800 active:scale-[0.985]"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#workflow"
                className="inline-flex items-center justify-center rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 transition hover:border-ink-300 hover:bg-ink-50"
              >
                See How It Works
              </a>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-ink-200/80 pt-6 sm:max-w-md sm:gap-6">
              {[
                ['< 30s', 'Customer to Google'],
                ['300 DPI', 'Print & A4 Sheets'],
                ['100%', 'Tenant Isolated'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">{value}</dt>
                  <dd className="mt-0.5 text-xs font-medium text-ink-500">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <HeroPresenceSimulator />
        </div>
      </section>

      {/* Capability Strip */}
      <section className="border-b border-ink-100 bg-ink-50/50 py-5">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs font-semibold text-ink-500 sm:px-8">
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4 text-brand-600" /> Permanent Bulk QR Pool
          </span>
          <span className="inline-flex items-center gap-2">
            <Nfc className="h-4 w-4 text-brand-600" /> Android Chrome Web NFC Writer
          </span>
          <span className="inline-flex items-center gap-2">
            <Printer className="h-4 w-4 text-brand-600" /> 3D Standee Mockups &amp; A4 Bulk PDF
          </span>
          <span className="inline-flex items-center gap-2">
            <MessageSquareHeart className="h-4 w-4 text-brand-600" /> Live Places Feed &amp; AI Replies
          </span>
          <span className="inline-flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand-600" /> Scan-to-Review Conversion Tracking
          </span>
        </div>
      </section>

      {/* Platform Features */}
      <section id="product" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-ink-900 sm:text-4xl">
            Built for agencies, print teams, and multi-location brands.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
            Design custom branded stands, bind hardware QR codes, write NFC chips, and track every
            customer interaction under one roof.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {PLATFORM_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="op-hover-lift rounded-2xl border border-ink-200/85 bg-white p-6 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-ink-200 bg-ink-50 px-2.5 py-0.5 text-[11px] font-semibold text-ink-600">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-tight text-ink-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Studio Spotlight */}
      <section id="studio" className="border-y border-ink-100 bg-[#f8fafc] py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <Layers className="h-3.5 w-3.5" /> Card &amp; Standee Studio
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-ink-900 sm:text-3xl">
              Design custom acrylic stands with your client&apos;s logo first, then assign any QR.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Upload transparent logos or erase solid backgrounds in one click, generate bespoke AI
              stand backgrounds, preview realistic 3D acrylic mockups for client approval, and export
              A4 bulk print grids ready for production.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Launch Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {[
              ['Logo BG Remover', 'One-click transparent PNG cutout'],
              ['3D Acrylic Preview', 'Client-ready table standee & PVC render'],
              ['A4 Bulk Sheet PDF', '8× CR80 cards or 4× 4×6 stands with cut marks'],
              ['20+ Layouts', 'Industry-calibrated typographic templates'],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs">
                <p className="text-sm font-bold text-ink-900">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Steps */}
      <section id="workflow" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-ink-900 sm:text-4xl">
            From zero to live reviews in one afternoon.
          </h2>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-ink-200/85 bg-white p-5 shadow-2xs"
            >
              <span className="font-mono text-xs font-bold text-brand-600">{item.step}</span>
              <h3 className="mt-2 text-base font-bold text-ink-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ Section (Rich Results SEO) */}
      <section id="faq" className="border-t border-ink-100 bg-[#f8fafc] py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-ink-900 sm:text-3xl">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-ink-600 sm:text-base">
              Everything teams ask before launching QR stands, NFC cards, and AI Google review flows.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-ink-200/85 bg-white p-5 shadow-2xs"
              >
                <h3 className="text-sm font-bold text-ink-900 sm:text-base">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section id="launch" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-16 sm:px-8 sm:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full opacity-40 blur-3xl"
            style={{ background: 'radial-gradient(closest-side, #1b66f0, transparent)' }}
          />
          <div className="relative z-10 mx-auto max-w-xl">
            <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Ready for production teams
            </div>
            <h2 className="text-2xl font-bold tracking-[-0.025em] sm:text-4xl">
              Start managing your business presence today.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
              Sign in to configure public profiles, assign bulk QR assets, print stands, and monitor
              live customer conversions.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-ink-100"
              >
                Sign in to OutPresence
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-100 bg-white py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-ink-500 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={24} textClassName="text-xs font-bold text-ink-900" />
            <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <p className="text-center sm:text-right">
            Public profiles, AI review assistant, QR/NFC hardware &amp; analytics.
          </p>
        </div>
      </footer>
    </div>
  );
}
