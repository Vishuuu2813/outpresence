'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  ExternalLink,
  Link2,
  MapPin,
  Palette,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  SearchX,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { CreateBusinessModal } from '@/components/admin/CreateBusinessModal.jsx';
import { formatImageUrl } from '@/lib/client/imageUtils.js';
import {
  Alert,
  CopyButton,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Panel,
  PanelHeader,
  SearchInput,
  Select,
  StatTile,
  TableSkeleton,
  formatDate,
  inputClass,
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
  const router = useRouter();
  const { setActiveBusiness, refresh } = useAuth();

  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  // Link QR Modal
  const [linkTarget, setLinkTarget] = useState(null);
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [unassignedQrs, setUnassignedQrs] = useState([]);
  const [linkingQr, setLinkingQr] = useState(false);

  // Delete Business Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

      return [
        business.name,
        business.slug,
        business.businessCode,
        business.qrPermanentId,
        business.category,
        business.phone,
        business.whatsapp,
        business.ownerId?.email,
        business.ownerId?.name,
        business.address?.city,
      ]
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

  async function openLinkModal(business) {
    setLinkTarget(business);
    setQrCodeInput(business.qrPermanentId || '');
    try {
      const payload = await api.raw('/api/admin/bulk-qr?status=unassigned&limit=25', { fresh: true });
      setUnassignedQrs(Array.isArray(payload?.data) ? payload.data : []);
    } catch {
      setUnassignedQrs([]);
    }
  }

  async function submitLinkQr(event) {
    event.preventDefault();
    if (!linkTarget || !qrCodeInput.trim()) return;
    setLinkingQr(true);
    setError('');
    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/assign-by-code', {
        code: qrCodeInput.trim(),
        businessId: linkTarget._id,
      });
      setNotice(payload?.message || `Linked ${qrCodeInput.trim()} to ${linkTarget.name}.`);
      setLinkTarget(null);
      await load({ silent: true });
      refresh();
    } catch (err) {
      setError(err.message || 'Unable to link QR asset.');
    } finally {
      setLinkingQr(false);
    }
  }

  async function confirmDeleteBusiness() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await api.del(`/api/businesses/${deleteTarget._id}`);
      setNotice(`Permanently deleted "${deleteTarget.name}" and its associated data.`);
      setDeleteTarget(null);
      await load({ silent: true });
      refresh();
    } catch (err) {
      setError(err.message || 'Unable to delete business.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenants"
        title="Businesses"
        description="Manage all businesses, physical QR & NFC links, Business Pairing IDs, and custom mini-sites."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => load({ silent: true })} disabled={refreshing}>
              {refreshing ? <Spinner /> : <RefreshCw className="h-4 w-4" />} Refresh
            </Button>
            <Button variant="secondary" onClick={() => setCreateOpen(true)}>
              Quick Add
            </Button>
            <Link href="/admin/onboarding">
              <Button variant="brand">
                <Plus className="h-4 w-4" /> Onboarding Studio
              </Button>
            </Link>
          </div>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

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
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Name, phone, ID, owner, city"
                className="w-60"
              />
              <Select value={category} onChange={(event) => setCategory(event.target.value)} options={categories} className="capitalize" />
            </div>
          }
        />

        {loading ? (
          <TableSkeleton rows={7} cols={8} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={businesses.length === 0 ? 'No businesses yet' : 'No businesses match'}
            description={
              businesses.length === 0
                ? 'Launch Onboarding Studio to create the first tenant with Google Maps scraping and custom design.'
                : 'Adjust the search or category filter to see the rest.'
            }
            action={
              businesses.length === 0 ? (
                <Link href="/admin/onboarding">
                  <Button variant="brand">
                    <Plus className="h-4 w-4" /> Onboard first business
                  </Button>
                </Link>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/50 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                  <th className="px-4 py-2.5 font-semibold">Business & Pairing ID</th>
                  <th className="px-3 py-2.5 font-semibold">Phone & WhatsApp</th>
                  <th className="px-3 py-2.5 font-semibold">Owner & City</th>
                  <th className="px-3 py-2.5 font-semibold">QR & NFC Code</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Joined</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((business) => {
                  const active = business.isActive !== false;
                  const pairId = business.businessCode || business.slug;
                  return (
                    <tr key={business._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {business.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={formatImageUrl(business.logoUrl)}
                              alt=""
                              className="h-9 w-9 shrink-0 rounded-lg border border-ink-100 bg-white object-contain p-0.5"
                            />
                          ) : (
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 ring-1 ring-brand-100">
                              {initials(business.name)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink-900">{business.name}</p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] text-ink-400">/{business.slug}</span>
                              <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-700">
                                {pairId}
                              </code>
                              <CopyButton value={pairId} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="flex items-center gap-1 font-medium text-ink-700">
                          <Phone className="h-3 w-3 text-ink-400" />
                          <span>{business.phone || '-'}</span>
                        </div>
                        {business.whatsapp && (
                          <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            WA: {business.whatsapp}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-medium text-ink-700">{business.ownerId?.name || business.category || '-'}</p>
                        <p className="text-[11px] text-ink-400">
                          {business.address?.city || business.ownerId?.email || '-'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {business.qrPermanentId ? (
                          <div className="flex items-center gap-1">
                            <code className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[11px] text-ink-700 ring-1 ring-ink-100">
                              {business.qrPermanentId}
                            </code>
                            <CopyButton value={business.qrPermanentId} />
                            <button
                              type="button"
                              onClick={() => openLinkModal(business)}
                              className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 hover:bg-brand-50"
                              title="Change linked QR asset"
                            >
                              Change
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openLinkModal(business)}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <Link2 className="h-3 w-3" /> Link QR
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-3">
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
                      <td className="px-3 py-3 text-[11px] text-ink-500">{formatDate(business.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveBusiness(business);
                              router.push('/dashboard');
                            }}
                            className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50"
                            title="Open Owner Dashboard as this business"
                          >
                            Select
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveBusiness(business);
                              router.push(`/admin/studio?businessId=${business._id}`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                            title="Open in Card Studio"
                          >
                            <Palette className="h-3 w-3" /> Studio
                          </button>
                          <Link
                            href={`/admin/onboarding?businessId=${business._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50"
                            title="Edit Business & Custom HTML/CSS"
                          >
                            <SlidersHorizontal className="h-3 w-3" /> Edit
                          </Link>
                          <Link
                            href={`/p/${business.slug}`}
                            target="_blank"
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-700"
                            title="View public mini-site"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(business)}
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete permanently"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
        onCreated={() => {
          load({ silent: true });
          refresh();
        }}
      />

      {/* Link Physical QR / NFC Card Modal */}
      <Modal
        open={Boolean(linkTarget)}
        onClose={() => setLinkTarget(null)}
        title={`Link QR / NFC to ${linkTarget?.name || ''}`}
        description="Pick an unassigned physical card from your pool or paste a printed qr_ code."
        footer={
          <>
            <Button variant="secondary" onClick={() => setLinkTarget(null)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={submitLinkQr} loading={linkingQr} disabled={!qrCodeInput.trim()}>
              <Link2 className="h-4 w-4" /> Link QR Asset
            </Button>
          </>
        }
      >
        <form onSubmit={submitLinkQr} className="space-y-4">
          <Field label="Physical QR / NFC Code ID">
            <input
              className={`${inputClass} font-mono`}
              value={qrCodeInput}
              onChange={(e) => setQrCodeInput(e.target.value)}
              placeholder="qr_xxxxxxxx"
              autoFocus
            />
          </Field>

          {unassignedQrs.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-ink-600">Available in-stock pool ({unassignedQrs.length}):</p>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-ink-100 bg-ink-50/50 p-2.5">
                {unassignedQrs.map((qr) => (
                  <button
                    key={qr._id}
                    type="button"
                    onClick={() => setQrCodeInput(qr.code)}
                    className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                      qrCodeInput === qr.code
                        ? 'border-brand-500 bg-brand-600 text-white'
                        : 'border-ink-200 bg-white text-ink-700 hover:border-brand-300'
                    }`}
                  >
                    {qr.code}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Delete Business Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name || ''}" permanently?`}
        description="This permanently removes the business, its public profile, subscriptions, review drafts, and analytics events."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteBusiness} loading={deleting}>
              <Trash2 className="h-4 w-4" /> Delete Permanently
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-relaxed text-rose-800">
          Warning: Printed QR codes bound to <strong>/{deleteTarget?.slug}</strong> will stop working immediately after deletion.
        </div>
      </Modal>
    </div>
  );
}
