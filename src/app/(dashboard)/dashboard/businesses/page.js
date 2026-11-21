'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Plus, Store } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Badge } from '@/components/ui/Badge.jsx';
import { BUSINESS_CATEGORIES } from '@/lib/utils/reviewKeywordsDatabase.js';

export default function DashboardBusinessesPage() {
  const { businesses, activeBusiness, setActiveBusiness, refresh } = useAuth();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [form, setForm] = useState({
    name: '',
    category: 'restaurant',
    phone: '',
    whatsapp: '',
    city: '',
    googleReviewUrl: '',
  });

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/api/businesses', {
        name: form.name.trim(),
        category: form.category,
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        googleReviewUrl: form.googleReviewUrl.trim(),
        address: { city: form.city.trim(), fullAddress: form.city.trim() },
      });
      if (res?.business) setActiveBusiness(res.business);
      await refresh();
      setCreating(false);
      setForm({ name: '', category: 'restaurant', phone: '', whatsapp: '', city: '', googleReviewUrl: '' });
    } catch (err) {
      setError(err.message || 'Unable to create business.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Locations</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Your Businesses</h1>
          <p className="mt-1 text-sm text-ink-500">Select an active business to manage its mini-site, QR artwork, and reviews.</p>
        </div>
        <Button size="sm" onClick={() => setCreating((c) => !c)}>
          <Plus className="h-4 w-4" /> {creating ? 'Cancel' : 'Add Business'}
        </Button>
      </header>

      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}

      {creating && (
        <form onSubmit={handleCreate} className="op-card space-y-4">
          <h2 className="text-sm font-semibold text-ink-900">New Business Profile</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-700">
              Business Name *
              <input className="op-input mt-1" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="The Green Bowl" required />
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Category
              <select className="op-input mt-1" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                {BUSINESS_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Phone
              <input className="op-input mt-1" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" />
            </label>
            <label className="text-xs font-semibold text-ink-700">
              City
              <input className="op-input mt-1" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} placeholder="Jaipur" />
            </label>
          </div>
          <label className="block text-xs font-semibold text-ink-700">
            Google Review URL
            <input className="op-input mt-1" value={form.googleReviewUrl} onChange={(e) => setForm((p) => ({ ...p, googleReviewUrl: e.target.value }))} placeholder="https://g.page/r/.../review" />
          </label>
          <div className="flex justify-end">
            <Button type="submit" loading={busy}>Create Business</Button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {businesses.map((biz) => {
          const isCurrent = activeBusiness?._id === biz._id;
          const pairCode = biz.businessCode || biz.slug;
          return (
            <div key={biz._id} className={`op-card flex flex-col justify-between gap-4 ${isCurrent ? 'ring-2 ring-brand-500' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-900 text-sm font-bold text-white">
                    <Store className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-ink-900">{biz.name}</h3>
                    <p className="truncate font-mono text-xs text-ink-500">/p/{biz.slug}</p>
                  </div>
                </div>
                <Badge tone={isCurrent ? 'green' : 'neutral'}>{isCurrent ? 'Active' : biz.category}</Badge>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink-50 px-3 py-2 text-xs">
                <span className="text-ink-500">Standee Pairing ID: <strong className="font-mono text-ink-900">{pairCode}</strong></span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(pairCode).catch(() => {});
                    setCopiedId(biz._id);
                    setTimeout(() => setCopiedId(''), 1500);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-brand-700"
                >
                  {copiedId === biz._id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === biz._id ? 'Copied' : 'Copy ID'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <Button size="sm" variant={isCurrent ? 'secondary' : 'primary'} onClick={() => setActiveBusiness(biz)}>
                  {isCurrent ? 'Selected' : 'Select Workspace'}
                </Button>
                <div className="flex items-center gap-2">
                  <Link href="/dashboard/profile" onClick={() => setActiveBusiness(biz)} className="text-xs font-semibold text-ink-700 hover:underline">
                    Edit Profile
                  </Link>
                  <Link href={`/p/${biz.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
                    Live <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
