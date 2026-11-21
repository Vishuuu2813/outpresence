'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Eye, MessageSquare, MousePointerClick, QrCode, Users } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { StatCard } from '@/components/ui/Card.jsx';

const ACTION_LABELS = {
  whatsapp_click: 'WhatsApp Chats',
  phone_click: 'Phone Calls',
  instagram_click: 'Instagram Visits',
  website_click: 'Website Opens',
  directions_click: 'Google Maps Directions',
};

export default function DashboardAnalyticsPage() {
  const { activeBusiness } = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeBusiness?._id) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get(`/api/analytics/${activeBusiness._id}/dashboard?days=${days}`, { fresh: true })
      .then((res) => {
        if (!cancelled) setData(res || null);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?._id, days]);

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

  const s = data?.summary || {};
  const conversion = s.totalViews > 0 ? Math.round(((s.googleReviewClicks || 0) / s.totalViews) * 100) : 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Telemetry</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Analytics & Conversion</h1>
          <p className="mt-1 text-sm text-ink-500">Real-time QR scans, profile views, and Google review funnel for {activeBusiness.name}.</p>
        </div>
        <div className="flex rounded-xl border border-ink-200 bg-white p-1 text-xs font-semibold">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 transition ${
                days === d ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <p className="text-sm text-ink-500">Loading telemetry…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Total Views" value={s.totalViews ?? 0} icon={Eye} tone="brand" />
            <StatCard label="QR / NFC Scans" value={s.qrScans ?? 0} icon={QrCode} tone="green" />
            <StatCard label="Unique Visitors" value={s.uniqueVisitors ?? 0} icon={Users} tone="neutral" />
            <StatCard label="AI Drafts" value={s.reviewDraftsGenerated ?? 0} icon={MessageSquare} tone="amber" />
            <StatCard label="Google Clicks" value={s.googleReviewClicks ?? 0} hint={`${conversion}% conversion`} icon={MousePointerClick} tone="brand" />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="op-card space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <BarChart3 className="h-4 w-4 text-brand-600" /> Quick Action Breakdown
              </h2>
              <div className="space-y-2.5">
                {(data?.actionBreakdown || []).map((row) => (
                  <div key={row.action} className="flex items-center justify-between rounded-xl border border-ink-100 bg-ink-50/50 px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-ink-700">{ACTION_LABELS[row.action] || row.action}</span>
                    <strong className="text-sm font-bold text-ink-900">{row.count}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="op-card space-y-3">
              <h2 className="text-sm font-semibold text-ink-900">Recent Visitor Activity</h2>
              {!(data?.recentActivity || []).length ? (
                <p className="py-8 text-center text-xs text-ink-400">No recent visitor events recorded.</p>
              ) : (
                <ul className="max-h-72 divide-y divide-ink-100 overflow-y-auto text-xs">
                  {data.recentActivity.map((ev) => (
                    <li key={ev._id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-semibold capitalize text-ink-800">{ev.eventType.replace(/_/g, ' ')}</p>
                        <p className="text-[11px] text-ink-400">Source: {ev.source || 'direct'} · {ev.deviceType || 'mobile'}</p>
                      </div>
                      <span className="text-[11px] text-ink-500">{new Date(ev.createdAt).toLocaleString('en-IN')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
