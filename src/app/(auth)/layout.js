import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <Link href="/" className="inline-flex items-center">
          <BrandLogo size={36} badge textClassName="text-base text-white" />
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
        <div className="flex items-center gap-2 text-xs text-white/50">
          <BrandLogo size={20} badge showText={false} />
          <span>OutPresence · Public profiles · Review assistant · QR/NFC assets</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-flex items-center lg:hidden">
            <BrandLogo size={32} textClassName="text-sm text-ink-900" />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
