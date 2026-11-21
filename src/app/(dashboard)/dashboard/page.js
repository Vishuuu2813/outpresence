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
  const { user, businesses, activeBusiness, setActiveBusiness, refresh } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);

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

  useEffect(() => {
    if (!activeBusiness?._id) {
      setMetrics(null);
      return undefined;
    }
    let cancelled = false;
    api
      .get(`/api/analytics/${activeBusiness._id}/dashboard?days=30`)
      .then((data) => {
        if (!cancelled) setMetrics(data?.summary || null);
      })
      .catch(() => {
        if (!cancelled) setMetrics(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?._id]);

  const activeBusinesses = businesses.filter((business) => business.isActive !== false);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Overview</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">
            Hi {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {activeBusiness
              ? `Viewing 30-day metrics for ${activeBusiness.name}.`
              : 'Add your first business to publish a profile and start collecting reviews.'}
          </p>
        </div>
        {activeBusiness?.slug && (
          <Link href={`/p/${activeBusiness.slug}`} target="_blank">
            <Button size="sm" variant="secondary">
              Open Mini-Site <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </header>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Businesses" value={activeBusinesses.length} icon={Store} tone="brand" />
        <StatCard
          label="Review drafts"
          value={metrics ? metrics.reviewDraftsGenerated : '—'}
          hint="Last 30 days"
          icon={MessageSquare}
          tone="amber"
        />
        <StatCard
          label="QR scans"
          value={metrics ? metrics.qrScans : '—'}
          hint={activeBusiness?.qrPermanentId || 'Physical asset'}
          icon={QrCode}
          tone="green"
        />
        <StatCard
          label="Profile views"
          value={metrics ? metrics.totalViews : '—'}
          hint={`${metrics?.googleReviewClicks ?? 0} Google clicks`}
          icon={TrendingUp}
          tone="neutral"
        />
      </div>

      <section className="op-card">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink-900">Your businesses</h2>
          <Link href="/dashboard/businesses">
            <Button size="sm" variant="secondary">Manage businesses</Button>
          </Link>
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
            <Link href="/dashboard/businesses" className="mt-4 inline-block">
              <Button size="sm">Create business</Button>
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-ink-100">
            {activeBusinesses.slice(0, 8).map((business) => {
              const isSelected = activeBusiness?._id === business._id;
              return (
                <li key={business._id || business.slug} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {business.name} {isSelected && <span className="ml-1 text-[11px] font-semibold text-brand-600">(Active)</span>}
                    </p>
                    <p className="truncate text-xs text-ink-500">
                      /p/{business.slug} · {business.category || 'uncategorised'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={business.isActive === false ? 'red' : 'green'}>
                      {business.isActive === false ? 'Inactive' : 'Live'}
                    </Badge>
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => setActiveBusiness(business)}
                        className="text-xs font-semibold text-ink-600 hover:text-ink-900"
                      >
                        Select
                      </button>
                    )}
                    <Link
                      href={`/p/${business.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="op-card">
          <h3 className="text-sm font-semibold text-ink-900">QR & NFC Assets</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Download your print-ready QR artwork or change where printed stands redirect in real time.
          </p>
          <Link href="/dashboard/qr" className="mt-4 inline-block">
            <Button size="sm" variant="secondary">Open QR & NFC assets</Button>
          </Link>
        </div>
        <div className="op-card">
          <h3 className="text-sm font-semibold text-ink-900">AI Review Assistant</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Review generated customer drafts, copy & click rates, and configure Hinglish/English/Hindi defaults.
          </p>
          <Link href="/dashboard/reviews" className="mt-4 inline-block">
            <Button size="sm" variant="secondary">See drafts & settings</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
