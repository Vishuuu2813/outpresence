import Link from 'next/link';

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-sm font-bold text-ink-900">
            OP
          </span>
          <span className="text-base font-semibold tracking-tight">OutPresence</span>
        </Link>
        <div>
          <p className="font-display text-4xl leading-tight tracking-tight">
            The reputation layer your counter staff never had time for.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            One profile, one QR code, one assistant that turns a happy guest into a published
            five-star review.
          </p>
        </div>
        <p className="text-xs text-white/40">Public profiles · Review assistant · QR/NFC assets</p>
      </div>

      <div className="flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-xs font-bold text-white">
              OP
            </span>
            <span className="text-sm font-semibold tracking-tight">OutPresence</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
