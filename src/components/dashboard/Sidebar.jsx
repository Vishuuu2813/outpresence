'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  QrCode,
  Settings,
  Store,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/businesses', label: 'Businesses', icon: Store },
  { href: '/dashboard/profile', label: 'Public profile', icon: Settings },
  { href: '/dashboard/qr', label: 'QR & NFC assets', icon: QrCode },
  { href: '/dashboard/reviews', label: 'Review drafts', icon: MessageSquare },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-full shrink-0 flex-col border-ink-100 bg-white md:h-screen md:w-64 md:border-r">
      <div className="flex h-16 items-center gap-2 border-b border-ink-100 px-5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-xs font-bold text-white">
          OP
        </span>
        <span className="text-sm font-semibold tracking-tight">OutPresence</span>
      </div>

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
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
