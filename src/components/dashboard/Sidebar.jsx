'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  QrCode,
  Settings,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/businesses', label: 'Businesses', icon: Store },
  { href: '/dashboard/profile', label: 'Public profile', icon: Settings },
  { href: '/dashboard/qr', label: 'QR & NFC assets', icon: QrCode },
  { href: '/dashboard/reviews', label: 'Review drafts', icon: MessageSquare },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
];

function getExpiryMeta(expiresAt) {
  if (!expiresAt) return null;
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return null;
  const daysLeft = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) return { label: `Expired ${Math.abs(daysLeft)}d ago`, tone: 'bg-red-50 text-red-700 border-red-200' };
  if (daysLeft === 0) return { label: 'Expires today', tone: 'bg-amber-50 text-amber-800 border-amber-200' };
  if (daysLeft <= 7) return { label: `Expires in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`, tone: 'bg-amber-50 text-amber-800 border-amber-200' };
  return { label: `Expires in ${daysLeft} days`, tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, businesses, activeBusiness, setActiveBusiness, isSuperAdmin, logout } = useAuth();
  const expiryMeta = getExpiryMeta(activeBusiness?.expiresAt || user?.expiresAt);

  return (
    <aside className="flex w-full shrink-0 flex-col border-ink-100 bg-white md:h-screen md:w-64 md:border-r">
      <div className="flex h-16 items-center justify-between border-b border-ink-100 px-5">
        <BrandLogo size={32} textClassName="text-sm font-semibold text-ink-900" />
        {isSuperAdmin && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-700 hover:bg-brand-100"
            title="Return to Admin Console"
          >
            <ShieldCheck className="h-3 w-3" /> Admin
          </Link>
        )}
      </div>

      {businesses.length > 0 && (
        <div className="border-b border-ink-100 px-3 py-3">
          <label className="mb-1 block px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Active Business
          </label>
          <select
            value={activeBusiness?._id || ''}
            onChange={(e) => {
              const found = businesses.find((b) => String(b._id) === e.target.value);
              if (found) setActiveBusiness(found);
            }}
            className="w-full rounded-xl border border-ink-200 bg-ink-50/70 px-2.5 py-2 text-xs font-semibold text-ink-900 focus:border-brand-500 focus:outline-none"
          >
            {businesses.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
          {activeBusiness?.slug && (
            <Link
              href={`/p/${activeBusiness.slug}`}
              target="_blank"
              className="mt-1.5 inline-flex items-center gap-1 px-1 text-[11px] font-medium text-brand-600 hover:underline"
            >
              View /p/{activeBusiness.slug} <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/dashboard' ? pathname === href : pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                active
                  ? 'bg-ink-900 font-semibold text-white'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-ink-100 p-3">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium text-ink-900">{user?.name || 'Account'}</p>
          <p className="truncate text-xs text-ink-500">{user?.email}</p>
          {expiryMeta && (
            <span className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${expiryMeta.tone}`}>
              <Clock className="h-3 w-3" />
              {expiryMeta.label}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
        <div className="mt-2 flex items-center justify-center gap-1.5 border-t border-ink-100 pt-2 text-[10px] font-semibold text-ink-400">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-transparent.png" alt="OutPresence" width={14} height={14} className="h-3.5 w-3.5 object-contain" />
          <span>Powered by OutPresence</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
