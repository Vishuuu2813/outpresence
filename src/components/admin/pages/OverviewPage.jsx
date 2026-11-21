'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Building2,
  CreditCard,
  MessageSquare,
  MousePointerClick,
  Plus,
  QrCode,
  RefreshCw,
  ScrollText,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  EmptyState,
  PageHeader,
  Panel,
  PanelHeader,
  Spinner,
  StatGridSkeleton,
  StatTile,
  TableSkeleton,
  formatDate,
  relativeTime,
} from '@/components/admin/AdminUI.jsx';

const METRICS = [
  { key: 'totalBusinesses', label: 'Active businesses', icon: Building2, tone: 'brand' },
  { key: 'totalUsers', label: 'Active accounts', icon: Users, tone: 'violet' },
  { key: 'totalQrScans', label: 'QR / NFC scans', icon: QrCode, tone: 'amber' },
  { key: 'totalGoogleClicks', label: 'Google clicks', icon: MousePointerClick, tone: 'emerald' },
  { key: 'totalReviewsDrafted', label: 'Reviews drafted', icon: MessageSquare, tone: 'rose' },
  { key: 'activeSubscriptions', label: 'Active plans', icon: CreditCard, tone: 'slate' },
];

const QUICK_ACTIONS = [
  {
    href: '/admin/onboarding',
    icon: Plus,
    title: 'Onboard a business',
    description: 'Scrape Google Maps, pick a theme, or craft custom HTML/CSS.',
  },
  {
    href: '/admin/users',
    icon: UserPlus,
    title: 'Provision an account',
    description: 'Create a business owner or another admin.',
  },
  {
    href: '/admin/qr',
    icon: QrCode,
    title: 'Generate QR / NFC batch',
    description: 'Create coded assets and export print-ready artwork.',
  },
  {
    href: '/admin/studio',
    icon: Sparkles,
    title: 'Card studio',
    description: 'Design 4x6 stands or PVC cards with 20 templates or AI.',
  },
  {
    href: '/admin/audit',
    icon: ScrollText,
    title: 'Audit log',
    description: 'Review every privileged action.',
  },
];

function humanize(action = '') {
  return action.replace(/_/g, ' ').toLowerCase();
}

export function OverviewPage() {
  const [metrics, setMetrics] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [logs, setLogs] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [overview, activity, healthPayload] = await Promise.allSettled([
        api.raw('/api/admin/overview', { fresh: silent }),
        api.raw('/api/admin/audit-logs?limit=7', { fresh: silent }),
        api.raw('/api/health', { fresh: silent }),
      ]);

      if (overview.status === 'fulfilled') {
        setMetrics(overview.value?.data?.metrics || null);
        setBusinesses(overview.value?.data?.recentBusinesses || []);
      } else {
        throw overview.reason;
      }

      setLogs(activity.status === 'fulfilled' ? activity.value?.data || [] : []);
      setHealth(healthPayload.status === 'fulfilled' ? healthPayload.value?.data || null : null);
    } catch (err) {
      setError(err.message || 'Unable to load the overview.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const scans = metrics?.totalQrScans || 0;
  const clicks = metrics?.totalGoogleClicks || 0;
  const clickRate = scans > 0 ? Math.round((clicks / scans) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Command center"
        title="Platform overview"
        description="Live health of the platform, the newest businesses, and the latest privileged actions in one place."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="md" onClick={() => load({ silent: true })} disabled={refreshing}>
              {refreshing ? <Spinner /> : <RefreshCw className="h-4 w-4" />}
              Refresh
            </Button>
            <Link href="/admin/onboarding">
              <Button variant="brand" size="md">
                <Plus className="h-4 w-4" /> Add Business
              </Button>
            </Link>
          </div>
        }
      />

      {error && <Alert tone="error">{error}</Alert>}

      {loading ? (
        <div className="space-y-4">
          <StatGridSkeleton count={6} />
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card xl:col-span-2">
              <TableSkeleton rows={6} cols={4} />
            </div>
            <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
              <TableSkeleton rows={6} cols={2} />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {METRICS.map((metric) => (
              <StatTile
                key={metric.key}
                label={metric.label}
                value={(metrics?.[metric.key] ?? 0).toLocaleString('en-IN')}
                icon={metric.icon}
                tone={metric.tone}
              />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel className="xl:col-span-2">
              <PanelHeader
                icon={Building2}
                title="Newest businesses"
                description="The ten most recently onboarded profiles"
                actions={
                  <Link
                    href="/admin/businesses"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                  >
                    View all <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              {businesses.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="No businesses yet"
                  description="As soon as owners create profiles they will show up here with their QR assignment state."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-ink-100 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                        <th className="px-5 py-2.5 font-semibold">Business</th>
                        <th className="px-5 py-2.5 font-semibold">Owner</th>
                        <th className="px-5 py-2.5 font-semibold">Category</th>
                        <th className="px-5 py-2.5 font-semibold">QR code</th>
                        <th className="px-5 py-2.5 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {businesses.map((business) => (
                        <tr key={business._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/50">
                          <td className="px-5 py-3">
                            <p className="font-medium text-ink-900">{business.name}</p>
                            <Link
                              href={`/p/${business.slug}`}
                              target="_blank"
                              className="text-[11px] text-ink-400 hover:text-brand-700"
                            >
                              /p/{business.slug}
                            </Link>
                          </td>
                          <td className="px-5 py-3">
                            <p className="text-xs font-medium text-ink-700">{business.ownerId?.name || '-'}</p>
                            <p className="text-[11px] text-ink-400">{business.ownerId?.email || ''}</p>
                          </td>
                          <td className="px-5 py-3 text-xs capitalize text-ink-600">{business.category || '-'}</td>
                          <td className="px-5 py-3">
                            {business.qrPermanentId ? (
                              <code className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[11px] text-ink-700 ring-1 ring-ink-100">
                                {business.qrPermanentId}
                              </code>
                            ) : (
                              <span className="text-[11px] font-medium text-amber-600">Not assigned</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-xs text-ink-500">{formatDate(business.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel>
                <PanelHeader icon={Sparkles} title="Quick actions" />
                <ul className="divide-y divide-ink-50">
                  {QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                      <li key={action.href}>
                        <Link
                          href={action.href}
                          className="group flex items-start gap-3 px-5 py-3 transition hover:bg-ink-50/60"
                        >
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-ink-900">{action.title}</span>
                            <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-500">
                              {action.description}
                            </span>
                          </span>
                          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-ink-300 transition group-hover:text-brand-600" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Panel>

              <Panel>
                <PanelHeader
                  icon={Activity}
                  title="Recent activity"
                  actions={
                    <Link href="/admin/audit" className="text-xs font-semibold text-brand-700 hover:text-brand-800">
                      Audit log
                    </Link>
                  }
                />
                {logs.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-ink-400">No admin activity recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-ink-50">
                    {logs.map((log) => (
                      <li key={log._id} className="flex items-start gap-3 px-5 py-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium capitalize text-ink-800">{humanize(log.action)}</p>
                          <p className="truncate text-[11px] text-ink-400">
                            {log.userId?.name || log.userId?.email || 'System'} · {relativeTime(log.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">Platform</p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                      health?.database === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                        : 'bg-rose-50 text-rose-700 ring-rose-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        health?.database === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    Database {health?.database || 'unknown'}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <dt className="text-ink-400">Env</dt>
                    <dd className="mt-0.5 font-semibold capitalize text-ink-800">{health?.env || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-400">Uptime</dt>
                    <dd className="mt-0.5 font-semibold text-ink-800">
                      {health ? `${Math.floor((health.uptimeSeconds || 0) / 60)}m` : '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-400">Scan to click</dt>
                    <dd className="mt-0.5 font-semibold text-ink-800">{clickRate}%</dd>
                  </div>
                </dl>
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
