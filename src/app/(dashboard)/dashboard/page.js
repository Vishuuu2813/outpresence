'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, MessageSquare, QrCode, Store, TrendingUp } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { api } from '@/lib/client/api';
import { StatCard } from '@/components/ui/Card.jsx';
import { Badge } from '@/components/ui/Badge.jsx';
import { Button } from '@/components/ui/Button.jsx';

export default function DashboardOverviewPage() {
  const { user, businesses, refresh } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await api.get('/api/businesses');
        if (!cancelled) await refresh();
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load your businesses.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const activeBusinesses = businesses.filter((business) => business.isActive !== false);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Overview</p>
        <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">
          Hi {user?.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {activeBusinesses.length
            ? 'Here is how your presence looks right now.'
            : 'Add your first business to publish a profile and start collecting reviews.'}
        </p>
      </header>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Businesses" value={activeBusinesses.length} icon={Store} tone="brand" />
        <StatCard label="Review drafts" value="—" hint="Connect a profile" icon={MessageSquare} tone="amber" />
        <StatCard label="QR assets" value="—" hint="Generate in admin" icon={QrCode} tone="green" />
        <StatCard label="Profile views" value="—" hint="7 day window" icon={TrendingUp} tone="neutral" />
      </div>

      <section className="op-card">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink-900">Your businesses</h2>
          <Button size="sm" variant="secondary">Add business</Button>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-ink-500">Loading…</p>
        ) : activeBusinesses.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-ink-200 px-4 py-10 text-center">
            <p className="text-sm font-medium text-ink-800">No business yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-ink-500">
              A business holds the public profile, the QR code and the review assistant. Create one to
              get a shareable link.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-ink-100">
            {activeBusinesses.map((business) => (
              <li key={business._id || business.slug} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-900">{business.name}</p>
                  <p className="truncate text-xs text-ink-500">
                    /p/{business.slug} · {business.category || 'uncategorised'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={business.isActive === false ? 'red' : 'green'}>
                    {business.isActive === false ? 'Inactive' : 'Live'}
                  </Badge>
                  <Link
                    href={`/p/${business.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="op-card">
          <h3 className="text-sm font-semibold text-ink-900">Print an asset</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Turn the profile into a QR sticker or an acrylic stand. Layouts come from the print
            service, so the artwork stays on brand.
          </p>
          <Button size="sm" variant="secondary" className="mt-4">Open QR assets</Button>
        </div>
        <div className="op-card">
          <h3 className="text-sm font-semibold text-ink-900">Review assistant</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Guests answer two taps, OutPresence drafts the review in their language, they post it on
            Google. Every step is tracked.
          </p>
          <Button size="sm" variant="secondary" className="mt-4">See drafts</Button>
        </div>
      </section>
    </div>
  );
}
