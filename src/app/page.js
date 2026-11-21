import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

const features = [
  {
    title: 'One profile, every channel',
    body: 'A fast public page for each business - hours, menu, contact, offers and reviews - served at /p/your-slug and linked from a single QR or NFC tap.',
  },
  {
    title: 'AI review assistant',
    body: 'Guests answer two taps, OutPresence drafts an on-brand review in their language, they copy it and post on Google in seconds.',
  },
  {
    title: 'Physical assets that ship',
    body: 'Acrylic stands, PVC cards and stickers generated in the browser with print-ready bleed, then tracked for scans.',
  },
  {
    title: 'Owner analytics',
    body: 'Scans, profile views, direction taps, WhatsApp clicks and review conversions per business, per asset, per day.',
  },
];

const steps = [
  'Add the business and drop in its Google review link.',
  'Pick a theme and publish the public profile.',
  'Print the QR/NFC asset from the card studio.',
  'Watch scans turn into published reviews.',
];

export default function LandingPage() {
  return (
    <main>
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/85 backdrop-blur">
        <div className="op-container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center">
            <BrandLogo size={34} textClassName="text-base" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-ink-600 md:flex">
            <a href="#product" className="hover:text-ink-900">Product</a>
            <a href="#how" className="hover:text-ink-900">How it works</a>
            <a href="#pricing" className="hover:text-ink-900">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="op-btn-ghost">Log in</Link>
            <Link href="/register" className="op-btn-primary">Get started</Link>
          </div>
        </div>
      </header>

      <section className="border-b border-ink-100 bg-ink-50/40">
        <div className="op-container grid gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-medium text-ink-600">
              Reputation infrastructure for local businesses
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.05] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              Turn footfall into <span className="text-brand-600">reputation</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              OutPresence gives every local business a public profile, an AI-assisted review flow
              and a printed QR/NFC asset - so a happy customer becomes a five-star review in under
              thirty seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className="op-btn-primary">Create your profile</Link>
              <Link href="/login" className="op-btn-ghost">Open dashboard</Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                ['30s', 'Guest to review'],
                ['4', 'Profile themes'],
                ['100%', 'Tenant isolated'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-2xl font-semibold tracking-tight text-ink-900">{value}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-wide text-ink-500">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="op-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-400">Public profile</p>
                  <p className="mt-1 text-lg font-semibold">The Salad Sprint</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Live
                </span>
              </div>
              <div className="mt-5 h-px bg-ink-100" />
              <div className="mt-5 space-y-3">
                {['Scan QR at the table', 'Pick what you loved', 'Copy your review', 'Post on Google'].map(
                  (step, index) => (
                    <div key={step} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="text-sm text-ink-700">{step}</span>
                    </div>
                  )
                )}
              </div>
              <div className="mt-5 rounded-xl border border-dashed border-ink-200 px-3 py-3 text-xs text-ink-500">
                Every step is tracked - scan, draft, copy, Google click.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="product" className="op-container py-20">
        <h2 className="op-section-title max-w-2xl">Everything a local business needs to be found and trusted.</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="op-card">
              <h3 className="text-base font-semibold text-ink-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="border-y border-ink-100 bg-ink-50/40">
        <div className="op-container py-20">
          <h2 className="op-section-title">Live in a single afternoon.</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step} className="rounded-2xl border border-ink-100 bg-white p-5">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Step {index + 1}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="op-container py-20">
        <div className="rounded-3xl border border-ink-100 bg-ink-900 px-8 py-14 text-center">
          <h2 className="font-display text-3xl tracking-tight text-white sm:text-4xl">
            Ready to own your presence?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">
            Start with a free profile, add assets when you are ready. Plans are managed from the
            admin console.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="op-btn bg-white text-ink-900 hover:bg-white/90">
              Create free profile
            </Link>
            <Link
              href="/login"
              className="op-btn border border-white/25 text-white hover:border-white/40"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-100 py-8">
        <div className="op-container flex flex-col items-center justify-between gap-3 text-xs text-ink-500 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={24} textClassName="text-xs font-semibold text-ink-900" />
            <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <p>Public profiles, review assistant, QR/NFC assets.</p>
        </div>
      </footer>
    </main>
  );
}
