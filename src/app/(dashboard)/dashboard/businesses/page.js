'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Store } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Badge } from '@/components/ui/Badge.jsx';

export default function DashboardBusinessesPage() {
  const { businesses, activeBusiness, setActiveBusiness } = useAuth();
  const [copiedId, setCopiedId] = useState('');

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Locations</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Your Businesses</h1>
          <p className="mt-1 text-sm text-ink-500">Select an active business to manage its mini-site, QR artwork, and reviews.</p>
        </div>
      </header>

      {businesses.length === 0 ? (
        <div className="op-card py-12 text-center">
          <p className="text-sm font-semibold text-ink-800">No business assigned yet</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-ink-500">
            Businesses are provisioned by the OutPresence team. Contact support to add a new location.
          </p>
        </div>
      ) : (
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
      )}
    </div>
  );
}
