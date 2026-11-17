'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Sidebar } from '@/components/dashboard/Sidebar.jsx';

export default function DashboardLayout({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="text-sm text-ink-500">Loading your workspace…</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 bg-ink-50/40">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
