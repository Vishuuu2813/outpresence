'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { BrandLogo } from '@/components/ui/BrandLogo.jsx';
import { Button } from '@/components/ui/Button.jsx';

export default function LoginPage() {
  const { login, user, logout } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => {
    if (error) setError('');
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please check and try again.');
      setShakeKey((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-[#f8fafc] text-ink-900">
      {/* Subtle architectural background depth (compositor-only, pointer-events-none) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="op-float-slow absolute -top-36 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(closest-side, rgba(27, 102, 240, 0.16), rgba(56, 189, 248, 0.08) 55%, transparent)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(ellipse 75% 65% at 50% 42%, #000 35%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 42%, #000 35%, transparent 100%)',
          }}
        />
      </div>

      {/* Minimal top header */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <Link
          href="/"
          className="op-animate-in inline-flex items-center gap-2 rounded-full border border-ink-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-ink-700 shadow-2xs backdrop-blur-sm transition hover:border-ink-300 hover:bg-white hover:text-ink-900"
          style={{ animationDelay: '0ms' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to home</span>
        </Link>

        <Link
          href="/"
          className="op-animate-in inline-flex items-center"
          style={{ animationDelay: '40ms' }}
        >
          <BrandLogo size={30} textClassName="text-sm font-bold tracking-tight text-ink-900" />
        </Link>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div
          key={shakeKey}
          className={`w-full max-w-[420px] ${shakeKey > 0 ? 'op-shake' : ''}`}
        >
          <div
            className="op-animate-in rounded-3xl border border-ink-200/85 bg-white/95 p-6 shadow-[0_18px_50px_-18px_rgba(15,23,42,0.16)] backdrop-blur-md sm:p-8"
            style={{ animationDelay: '60ms' }}
          >
            {/* Card header */}
            <div
              className="op-animate-in flex flex-col items-start"
              style={{ animationDelay: '110ms' }}
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-ink-100 bg-ink-50/80 shadow-2xs">
                <BrandLogo size={28} showText={false} />
              </div>
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink-900 sm:text-[26px]">
                Sign in to OutPresence
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                Enter your account email and password to open your workspace.
              </p>
            </div>

            {/* Active Session Switcher (if already authenticated) */}
            {user && (
              <div
                className="op-animate-in mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-200 bg-brand-50/75 px-3.5 py-2.5 text-xs text-brand-950"
                style={{ animationDelay: '140ms' }}
              >
                <span className="truncate">
                  Active: <strong className="font-semibold">{user.email}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    href={user.role === 'super_admin' ? '/admin' : '/dashboard'}
                    className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                  >
                    Open {user.role === 'super_admin' ? 'Admin' : 'Dashboard'}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="font-semibold text-ink-600 transition hover:text-ink-900 hover:underline"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div
                className="op-animate-in space-y-1.5"
                style={{ animationDelay: '165ms' }}
              >
                <label htmlFor="login-email" className="block text-[13px] font-semibold text-ink-800">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@business.com"
                    className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-3.5 text-base font-medium text-ink-900 transition duration-150 placeholder:font-normal placeholder:text-ink-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 sm:text-sm"
                  />
                </div>
              </div>

              <div
                className="op-animate-in space-y-1.5"
                style={{ animationDelay: '220ms' }}
              >
                <label htmlFor="login-password" className="block text-[13px] font-semibold text-ink-800">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={update('password')}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-11 text-base font-medium text-ink-900 transition duration-150 placeholder:font-normal placeholder:text-ink-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <div
                className="op-animate-in pt-1.5"
                style={{ animationDelay: '275ms' }}
              >
                <Button
                  type="submit"
                  size="lg"
                  loading={loading}
                  className="h-11 w-full rounded-xl bg-ink-900 text-sm font-semibold text-white shadow-sm transition-transform duration-150 hover:bg-ink-800 active:scale-[0.985]"
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </div>
            </form>

            {/* Minimal trust strip */}
            <div
              className="op-animate-in mt-6 flex items-center justify-center gap-1.5 border-t border-ink-100 pt-4 text-[11px] font-medium text-ink-400"
              style={{ animationDelay: '320ms' }}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Encrypted workspace session · Role-aware redirect</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
