'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Input } from '@/components/ui/Input.jsx';

export default function LoginPage() {
  const { login, user, logout } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl tracking-tight text-ink-900">Welcome back</h1>
      <p className="mt-2 text-sm text-ink-500">Sign in to your OutPresence Admin Console or Business Dashboard.</p>

      {user && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs text-brand-900">
          <span>
            Signed in as <strong>{user.email}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={user.role === 'super_admin' ? '/admin' : '/dashboard'}
              className="font-semibold text-brand-700 hover:underline"
            >
              Open {user.role === 'super_admin' ? 'Admin' : 'Dashboard'}
            </Link>
            <button type="button" onClick={logout} className="font-semibold text-ink-600 hover:underline">
              Switch account
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update('email')}
          placeholder="owner@business.com"
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={update('password')}
          placeholder="••••••••"
        />

        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        New to OutPresence?{' '}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Request access
        </Link>
      </p>
    </div>
  );
}
