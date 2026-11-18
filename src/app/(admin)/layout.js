'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Badge } from '@/components/ui/Badge.jsx';

export default function AdminLayout({ children }) {
  const { user, loading, isAuthenticated, isSuperAdmin, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace('/login');
    else if (!isSuperAdmin) router.replace('/dashboard');
  }, [isAuthenticated, isSuperAdmin, loading, router]);

  if (loading || !isAuthenticated || !isSuperAdmin) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="text-sm text-ink-500">Loading the admin console…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50/40">
      <header className="border-b border-ink-100 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-xs font-bold text-white">
              OP
            </span>
            <span className="text-sm font-semibold tracking-tight">OutPresence</span>
            <Badge tone="brand">Admin</Badge>
          </Link>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-ink-900">{user?.name}</p>
              <p className="text-xs text-ink-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-600 transition hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
