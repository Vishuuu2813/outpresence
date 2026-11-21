'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, Menu, X } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { api } from '@/lib/client/api.js';
import { AdminSidebar } from '@/components/admin/AdminSidebar.jsx';
import { Spinner } from '@/components/admin/AdminUI.jsx';

const TITLES = {
  '/admin': 'Overview',
  '/admin/businesses': 'Businesses',
  '/admin/onboarding': 'Business Onboarding & Studio',
  '/admin/users': 'Accounts',
  '/admin/qr': 'QR & NFC registry',
  '/admin/studio': 'Card studio',
  '/admin/audit': 'Audit log',
  '/admin/settings': 'Settings',
};

export default function AdminLayout({ children }) {
  const { user, businesses, activeBusiness, setActiveBusiness, loading, isAuthenticated, isSuperAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace('/login');
    else if (!isSuperAdmin) router.replace('/dashboard');
  }, [isAuthenticated, isSuperAdmin, loading, router]);

  // Warm the first screen while the browser is idle so navigation feels instant.
  useEffect(() => {
    if (!isSuperAdmin) return undefined;
    const warm = () => {
      [
        '/api/admin/overview',
        '/api/admin/users',
        '/api/admin/bulk-qr?page=1&limit=25',
        '/api/admin/audit-logs?page=1&limit=30',
      ].forEach((path) => {
        api.raw(path).catch(() => {});
      });
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warm, 300);
    return () => window.clearTimeout(id);
  }, [isSuperAdmin]);

  if (loading || !isAuthenticated || !isSuperAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-50">
        <div className="flex flex-col items-center gap-3 text-center">
          <Spinner className="h-6 w-6 text-brand-600" />
          <p className="text-sm font-medium text-ink-500">Loading the admin console...</p>
        </div>
      </div>
    );
  }

  const title = TITLES[pathname] || 'Admin console';

  return (
    <div className="min-h-screen bg-ink-50/70">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">
        <AdminSidebar pathname={pathname} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            <AdminSidebar pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-800 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">Admin console</p>
            <p className="truncate text-sm font-semibold tracking-tight text-ink-900">{title}</p>
          </div>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            {businesses.length > 0 && (
              <div className="hidden items-center gap-2 md:flex">
                <select
                  aria-label="Active business switcher"
                  value={activeBusiness?._id || ''}
                  onChange={(event) => {
                    const selected = businesses.find((b) => String(b._id) === event.target.value);
                    if (selected) setActiveBusiness(selected);
                  }}
                  className="max-w-[200px] rounded-xl border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-800 focus:border-brand-500 focus:outline-none"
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
                    className="inline-flex items-center gap-1 rounded-xl border border-ink-200 bg-ink-50 px-2.5 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-100"
                    title="Open selected business public mini-site"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Mini-Site
                  </Link>
                )}
              </div>
            )}
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Super admin
            </span>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-500 transition hover:bg-ink-100 hover:text-ink-800 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View site
            </Link>
            <div className="flex items-center gap-2.5 border-l border-ink-100 pl-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-[160px] truncate text-xs font-semibold text-ink-900">{user?.name || 'Administrator'}</p>
                <p className="max-w-[160px] truncate text-[10px] text-ink-400">{user?.email}</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-white">
                {(user?.name || user?.email || 'A')
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')
                  .toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1560px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
