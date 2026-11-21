'use client';

import Link from 'next/link';
import {
  Building2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  QrCode,
  ScrollText,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/admin/businesses', label: 'Businesses', icon: Building2 },
      { href: '/admin/onboarding', label: 'Add Business', icon: PlusCircle },
      { href: '/admin/users', label: 'Accounts', icon: Users },
    ],
  },
  {
    label: 'Assets',
    items: [
      { href: '/admin/qr', label: 'QR & NFC registry', icon: QrCode },
      { href: '/admin/studio', label: 'Card studio', icon: Sparkles },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/audit', label: 'Audit log', icon: ScrollText },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function isActive(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'A'
  );
}

import { BrandLogo } from '@/components/ui/BrandLogo.jsx';

export function AdminSidebar({ pathname, onNavigate }) {
  const { user, activeBusiness, logout } = useAuth();

  return (
    <div className="flex h-full flex-col bg-ink-900 text-white">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <BrandLogo size={36} badge showText={false} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">OutPresence</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/35">Admin console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6 last:mb-0">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                        active
                          ? 'bg-white/[0.09] font-semibold text-white'
                          : 'font-medium text-white/55 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-400" />
                      )}
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-brand-300' : 'text-white/40 group-hover:text-white/70'}`}
                        strokeWidth={1.9}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
        {activeBusiness && (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">Active tenant</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-white">{activeBusiness.name}</p>
            <Link
              href={`/p/${activeBusiness.slug}`}
              target="_blank"
              className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] text-brand-300 hover:underline"
            >
              /p/{activeBusiness.slug}
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </div>
        )}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/50 transition hover:bg-white/[0.05] hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View public site
        </a>
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-600 text-[11px] font-bold">
            {initials(user?.name || user?.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white/90">{user?.name || 'Administrator'}</p>
            <p className="truncate text-[10px] text-white/40">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="rounded-lg p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center justify-center gap-1.5 pt-1 text-[10px] font-medium text-white/35">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-transparent.png" alt="OutPresence" width={14} height={14} className="h-3.5 w-3.5 object-contain opacity-80" />
          <span>OutPresence Admin</span>
        </div>
      </div>
    </div>
  );
}
