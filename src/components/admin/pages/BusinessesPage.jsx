'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Building2, ExternalLink, MapPin, Plus, QrCode, RefreshCw, SearchX } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import { CreateBusinessModal } from '@/components/admin/CreateBusinessModal.jsx';
import {
  Alert,
  CopyButton,
  EmptyState,
  PageHeader,
  Panel,
  PanelHeader,
  SearchInput,
  Select,
  StatTile,
  TableSkeleton,
  formatDate,
} from '@/components/admin/AdminUI.jsx';

function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'B'
  );
}

export function BusinessesPage() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const payload = await api.raw('/api/businesses', { fresh: silent });
      setBusinesses(Array.isArray(payload?.data) ? payload.data : []);
    } catch (err) {
      setError(err.message || 'Unable to load businesses.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => {
    const unique = [...new Set(businesses.map((business) => business.category).filter(Boolean))].sort();
    return [{ value: 'all', label: 'All categories' }, ...unique.map((value) => ({ value, label: value }))];
  }, [businesses]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return businesses.filter((business) => {
      if (category !== 'all' && business.category !== category) return false;
      if (!term) return true;

      return [business.name, business.slug, business.ownerId?.email, business.ownerId?.name, business.address?.city]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [businesses, search, category]);

  const stats = useMemo(
    () => ({
      total: businesses.length,
      active: businesses.filter((business) => business.isActive !== false).length,
      withQr: businesses.filter((business) => Boolean(business.qrPermanentId)).length,
      cities: new Set(businesses.map((business) => business.address?.city).filter(Boolean)).size,
    }),
    [businesses]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenants"
        title="Businesses"
        description="Every public profile on the platform, with its owner, location and permanent QR code."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => load({ silent: true })} disabled={refreshing}>
              {refreshing ? <Spinner /> : <RefreshCw className="h-4 w-4" />} Refresh
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create business
            </Button>
          </div>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total businesses" value={stats.total} icon={Building2} tone="brand" />
        <StatTile label="Active" value={stats.active} icon={Building2} tone="emerald" />
        <StatTile label="QR assigned" value={stats.withQr} icon={QrCode} tone="amber" />
        <StatTile label="Cities" value={stats.cities} icon={MapPin} tone="violet" />
      </div>

      <Panel>
        <PanelHeader
          icon={Building2}
          title="Directory"
          description={`${filtered.length} of ${businesses.length} profiles`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput value={search} onChange={setSearch} placeholder="Name, owner, city" className="w-56" />
              <Select value={category} onChange={(event) => setCategory(event.target.value)} options={categories} className="capitalize" />
            </div>
          }
        />

        {loading ? (
          <TableSkeleton rows={7} cols={7} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={businesses.length === 0 ? 'No businesses yet' : 'No businesses match'}
            description={
              businesses.length === 0
                ? 'Create the first tenant: profile, owner login and the first QR card in one flow.'
                : 'Adjust the search or category filter to see the rest.'
            }
            action={
              businesses.length === 0 ? (
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" /> Create business
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/50 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                  <th className="px-5 py-2.5 font-semibold">Business</th>
                  <th className="px-5 py-2.5 font-semibold">Owner</th>
                  <th className="px-5 py-2.5 font-semibold">Category</th>
                  <th className="px-5 py-2.5 font-semibold">City</th>
                  <th className="px-5 py-2.5 font-semibold">QR code</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 font-semibold">Joined</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((business) => {
                  const active = business.isActive !== false;
                  return (
                    <tr key={business._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {business.logoUrl ? (
                            <img
                              src={business.logoUrl}
                              alt=""
                              className="h-9 w-9 shrink-0 rounded-lg border border-ink-100 object-cover"
                            />
                          ) : (
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 ring-1 ring-brand-100">
                              {initials(business.name)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink-900">{business.name}</p>
                            <p className="truncate text-[11px] text-ink-400">/{business.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-xs font-medium text-ink-700">{business.ownerId?.name || '-'}</p>
                        <p className="text-[11px] text-ink-400">{business.ownerId?.email || ''}</p>
                      </td>
                      <td className="px-5 py-3 text-xs capitalize text-ink-600">{business.category || '-'}</td>
                      <td className="px-5 py-3 text-xs text-ink-600">{business.address?.city || '-'}</td>
                      <td className="px-5 py-3">
                        {business.qrPermanentId ? (
                          <div className="flex items-center gap-1">
                            <code className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[11px] text-ink-700 ring-1 ring-ink-100">
                              {business.qrPermanentId}
                            </code>
                            <CopyButton value={business.qrPermanentId} />
                          </div>
                        ) : (
                          <span className="text-[11px] font-medium text-amber-600">Not assigned</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                            active
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-ink-100 text-ink-500 ring-ink-200'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-ink-400'}`} />
                          {active ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[11px] text-ink-500">{formatDate(business.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/p/${business.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-50"
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <CreateBusinessModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => load({ silent: true })}
      />
    </div>
  );
}
