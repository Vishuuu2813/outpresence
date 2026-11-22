'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Menu,
  Nfc,
  QrCode,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

const DEMO_STAGES = [
  {
    id: 'tap',
    label: '1. Tap NFC or Scan QR',
    caption: 'Customer taps the counter stand or PVC card with any phone — zero app required.',
    badge: 'NFC + QR Active',
    business: 'The Salad Sprint',
    slug: '/p/the-salad-sprint',
    draft: 'Quick tap opens your verified business page in under a second.',
    tags: ['Friendly team', 'Fresh bowls', 'Fast pickup'],
    stars: 5,
    status: 'Counter Stand Scanned',
  },
  {
    id: 'draft',
    label: '2. Pick Highlights & Draft',
    caption: 'Two quick taps generate a natural, personal Google review draft tailored to the visit.',
    badge: 'AI Draft Ready',
    business: 'The Salad Sprint',
    slug: '/p/the-salad-sprint',
    draft:
      'Stopped by The Salad Sprint for lunch — super fresh ingredients, quick counter service, and spotless seating. Easily our go-to healthy spot nearby!',
    tags: ['Friendly team ✓', 'Fresh bowls ✓', 'Fast pickup'],
    stars: 5,
    status: 'Draft Ready to Copy',
  },
  {
    id: 'post',
    label: '3. Post 5★ Review & Sync',
    caption: 'Guest posts directly to Google Maps while live analytics and AI replies update your dashboard.',
    badge: '5★ Published',
    business: 'The Salad Sprint',
    slug: '/p/the-salad-sprint',
    draft: 'Posted to Google · Owner reply drafted automatically in dashboard.',
    tags: ['4.9★ Live Sync', '+124% Monthly Velocity'],
    stars: 5,
    status: 'Conversion Logged',
  },
];

export function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/75 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center">
          <BrandLogo size={34} textClassName="text-base font-bold tracking-tight text-ink-900" />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
          <a href="#product" className="transition hover:text-ink-900">
            Platform
          </a>
          <a href="#workflow" className="transition hover:text-ink-900">
            Workflow
          </a>
          <a href="#studio" className="transition hover:text-ink-900">
            Card Studio
          </a>
          <a href="#launch" className="transition hover:text-ink-900">
            Get Started
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-ink-100 hover:text-ink-900"
          >
            Log in
          </Link>
          <Link
            href="/login"
            className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white shadow-2xs transition hover:bg-ink-800 active:scale-[0.985]"
          >
            Open Console
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/login"
            className="rounded-xl bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            Log in
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-700"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-ink-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1 text-sm font-medium text-ink-700">
            {[
              ['#product', 'Platform'],
              ['#workflow', 'Workflow'],
              ['#studio', 'Card Studio'],
              ['#launch', 'Get Started'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 transition hover:bg-ink-50 hover:text-ink-900"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-1 gap-2 border-t border-ink-100 pt-3">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center rounded-xl bg-ink-900 py-2.5 text-sm font-semibold text-white"
            >
              Sign in to Workspace
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function HeroPresenceSimulator() {
  const [stageIdx, setStageIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % DEMO_STAGES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused]);

  const active = DEMO_STAGES[stageIdx];

  return (
    <div
      className="op-animate-in relative"
      style={{ animationDelay: '140ms' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle Cobalt Ambient Glow behind preview */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-70 blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 65% 35%, rgba(27, 102, 240, 0.16), rgba(16, 185, 129, 0.08) 55%, transparent 75%)',
        }}
      />

      <div className="relative overflow-hidden rounded-3xl border border-ink-200/90 bg-white p-4 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.2)] sm:p-6">
        {/* Interactive Step Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-ink-100/80 p-1">
          {DEMO_STAGES.map((stage, index) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                setPaused(true);
                setStageIdx(index);
              }}
              className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                stageIdx === index
                  ? 'bg-white text-ink-900 shadow-xs'
                  : 'text-ink-500 hover:text-ink-800'
              }`}
            >
              <span className="block truncate">{stage.label}</span>
            </button>
          ))}
        </div>

        {/* Live Stage Viewport */}
        <div className="mt-4 grid gap-4 sm:grid-cols-[0.9fr_1.1fr] sm:items-stretch">
          {/* Physical Acrylic / NFC Stand Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-[#0f172a] p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300">
                <Nfc className="h-3 w-3" /> NFC + QR Stand
              </span>
              <span className="font-mono text-[10px] text-white/50">4×6 in</span>
            </div>

            <div className="my-5 flex flex-col items-center text-center">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg">
                <QrCode className="h-full w-full text-ink-900" strokeWidth={1.6} />
                <span
                  className={`op-pulse-ring pointer-events-none absolute -inset-1 rounded-2xl border-2 ${
                    stageIdx === 0 ? 'border-sky-400' : 'border-emerald-400/60'
                  }`}
                />
              </div>
              <p className="mt-3 text-xs font-bold tracking-tight text-white">{active.business}</p>
              <div className="mt-1 flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: active.stars }).map((_, idx) => (
                  <Star key={idx} className="h-3 w-3 fill-current" />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] text-white/60">
              <span className="font-mono">{active.slug}</span>
              <span className="font-semibold text-emerald-400">Live</span>
            </div>
          </div>

          {/* Mobile Review Screen Preview */}
          <div
            key={active.id}
            className="op-animate-in flex flex-col justify-between rounded-2xl border border-ink-200 bg-ink-50/70 p-4"
            style={{ animationDuration: '280ms' }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <Sparkles className="h-3 w-3" /> {active.badge}
                </span>
                <span className="text-[11px] font-medium text-ink-400">{active.status}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {active.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                      tag.includes('✓') || tag.includes('★')
                        ? 'border-brand-200 bg-brand-50 text-brand-700'
                        : 'border-ink-200 bg-white text-ink-600'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-ink-200 bg-white p-3 text-xs leading-relaxed text-ink-700 shadow-2xs">
                {active.draft}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <p className="text-[11px] leading-snug text-ink-500">{active.caption}</p>
              <button
                type="button"
                onClick={() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1400);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
