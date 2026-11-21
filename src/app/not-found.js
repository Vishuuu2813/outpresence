import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink-900 px-5 text-white">
      <div className="w-full max-w-md text-center">
        <div className="mb-5 flex justify-center">
          <BrandLogo size={42} badge showText={false} />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">404</p>
        <h1 className="mt-2 font-display text-3xl leading-tight">This page is not here</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/60">
          The profile may have been renamed or unpublished. If you scanned a printed card, check the
          code and try again.
        </p>
        <Link
          href="/"
          className="op-btn mt-6 bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-white/90"
        >
          Go to OutPresence
        </Link>
      </div>
    </main>
  );
}
