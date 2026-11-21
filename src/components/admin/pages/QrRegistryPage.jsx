'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  FolderPlus,
  Layers,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  ScanLine,
  SearchX,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  CopyButton,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  PanelHeader,
  SearchInput,
  Select,
  StatTile,
  StatusPill,
  TableSkeleton,
  formatDate,
} from '@/components/admin/AdminUI.jsx';
import {
  AssignByCodeModal,
  GenerateBatchModal,
  MoveToGroupModal,
  RenameGroupModal,
  cardTypeLabel,
} from '@/components/admin/QrDialogs.jsx';
import { QrAssetModal } from '@/components/admin/QrAssetModal.jsx';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'retired', label: 'Retired' },
];

const PAGE_SIZE = 25;

export function QrRegistryPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: PAGE_SIZE });
  const [stats, setStats] = useState(null);
  const [groups, setGroups] = useState([]);
  const [businesses, setBusinesses] = useState([]);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [group, setGroup] = useState('all');

  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [generateOpen, setGenerateOpen] = useState(false);
  const [assignCodeOpen, setAssignCodeOpen] = useState(false);
  const [assignInitialCode, setAssignInitialCode] = useState('');
  const [moveOpen, setMoveOpen] = useState(false);
  const [renameGroup, setRenameGroup] = useState(null);
  const [assetId, setAssetId] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [groupsExpanded, setGroupsExpanded] = useState(true);
  const [downloadModal, setDownloadModal] = useState(null); // { ids?, groupName?, filename } | null
  const [downloadFormat, setDownloadFormat] = useState('png');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, group]);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError('');

      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (status !== 'all') params.set('status', status);
      if (group !== 'all') params.set('groupName', group);

      try {
        const payload = await api.raw(`/api/admin/bulk-qr?${params.toString()}`, { fresh: silent });
        setItems(Array.isArray(payload?.data) ? payload.data : []);
        setPagination(payload?.pagination || { page, pages: 1, total: 0, limit: PAGE_SIZE });
        setStats(payload?.stats || null);
        setGroups(Array.isArray(payload?.groups) ? payload.groups : []);
        setSelected([]);
      } catch (err) {
        setError(err.message || 'Unable to load the QR registry.');
      } finally {
        setLoading(false);
      }
    },
    [page, debouncedSearch, status, group]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .raw('/api/businesses')
      .then((payload) => setBusinesses(Array.isArray(payload?.data) ? payload.data : []))
      .catch(() => setBusinesses([]));
  }, []);

  const groupOptions = useMemo(
    () => [{ value: 'all', label: 'All groups' }, ...groups.map((entry) => ({ value: entry.name, label: entry.name }))],
    [groups]
  );

  const allSelected = items.length > 0 && items.every((item) => selected.includes(item._id));

  function toggleSelectAll() {
    setSelected(allSelected ? [] : items.map((item) => item._id));
  }

  function toggleSelected(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));
  }

  function requestZipDownload(options) {
    setDownloadModal(options);
  }

  async function downloadZip({ ids, groupName, filename, format = 'png' }) {
    setBusy('download');
    setError('');
    try {
      await api.download(
        '/api/admin/bulk-qr/bulk-download',
        { ids, groupName, format },
        filename || `outpresence-qr-${format}-${Date.now()}.zip`
      );
      setNotice(`ZIP export (${format.toUpperCase()}) ready - check your downloads.`);
      setDownloadModal(null);
    } catch (err) {
      setError(err.message || 'Unable to prepare the ZIP.');
    } finally {
      setBusy('');
    }
  }

  function exportVendorCsv() {
    const sourceItems = selected.length > 0 ? items.filter((item) => selected.includes(item._id)) : items;
    if (!sourceItems.length) {
      setError('No QR codes loaded to export.');
      return;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'QR_Code_ID',
      'Target_Web_URL',
      'NFC_Tap_URL',
      'Status',
      'Assigned_Business',
      'Business_Category',
      'Group_Name',
      'Batch_ID',
      'Asset_Type',
      'Total_Scans',
      'Notes',
      'Created_Date',
    ];
    const rows = sourceItems.map((item) => [
      item.code,
      `${origin}/p/${item.code}`,
      `${origin}/p/${item.code}?src=nfc`,
      item.status,
      item.businessId?.name || 'Unassigned',
      item.businessId?.category || '',
      item.groupName || item.batchName || '',
      item.batchId || '',
      item.cardType || 'nfc_card',
      item.scanCount || 0,
      item.notes || '',
      item.createdAt ? new Date(item.createdAt).toISOString().split('T')[0] : '',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vendor-qr-registry-${group !== 'all' ? `${group}-` : ''}${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice(`Vendor CSV exported (${sourceItems.length} rows).`);
  }

  async function moveSelected(groupName) {
    await api.rawPost('/api/admin/bulk-qr/bulk-group', { ids: selected, groupName });
    setNotice(`${selected.length} assets moved to "${groupName}".`);
    await load({ silent: true });
  }

  async function syncBusinesses() {
    setBusy('sync');
    setError('');
    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/sync-businesses', {});
      setNotice(payload?.message || 'Business QR codes synced.');
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to sync business codes.');
    } finally {
      setBusy('');
    }
  }

  async function runConfirm() {
    if (!confirm) return;
    setBusy('confirm');
    setError('');
    try {
      await confirm.run();
      setConfirm(null);
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'The action could not be completed.');
      setConfirm(null);
    } finally {
      setBusy('');
    }
  }

  function requestDeleteAsset(asset) {
    if (!asset) return;
    setAssetId('');
    setConfirm({
      title: 'Delete this asset?',
      description: `${asset.code} will stop resolving immediately. Printed cards carrying it will land on the not-found page.`,
      label: 'Delete asset',
      run: async () => {
        await api.del(`/api/admin/bulk-qr/${asset._id}`);
        setNotice(`Asset ${asset.code} deleted.`);
      },
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory"
        title="QR & NFC registry"
        description="Every printable code lives here: generate batches, bind them to businesses, export print-ready artwork."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={exportVendorCsv} disabled={items.length === 0}>
              <FileSpreadsheet className="h-4 w-4" /> Export Vendor CSV
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setAssignInitialCode('');
                setAssignCodeOpen(true);
              }}
            >
              <ScanLine className="h-4 w-4" /> Assign by code
            </Button>
            <Button variant="brand" onClick={() => setGenerateOpen(true)}>
              <Plus className="h-4 w-4" /> Generate batch
            </Button>
          </div>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total assets" value={(stats?.total ?? 0).toLocaleString('en-IN')} icon={QrCode} tone="brand" />
        <StatTile label="Assigned" value={(stats?.assigned ?? 0).toLocaleString('en-IN')} icon={ScanLine} tone="emerald" />
        <StatTile label="In the pool" value={(stats?.unassigned ?? 0).toLocaleString('en-IN')} icon={Layers} tone="amber" />
        <StatTile
          label="Batches / groups"
          value={`${stats?.batchesCount ?? 0} / ${stats?.groupsCount ?? 0}`}
          icon={Layers}
          tone="violet"
        />
      </div>

      {/* Collapsible Visual Groups & Collections */}
      {groups.length > 0 && (
        <Panel>
          <div className="flex items-center justify-between px-5 py-3.5">
            <button
              type="button"
              onClick={() => setGroupsExpanded((prev) => !prev)}
              className="flex items-center gap-2 text-left"
            >
              {groupsExpanded ? (
                <ChevronDown className="h-4 w-4 text-ink-500" />
              ) : (
                <ChevronRight className="h-4 w-4 text-ink-500" />
              )}
              <Layers className="h-4 w-4 text-brand-600" />
              <span className="text-sm font-semibold text-ink-900">Groups & Collections</span>
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">
                {groups.length}
              </span>
            </button>
            <Button size="sm" variant="secondary" onClick={() => setGenerateOpen(true)}>
              <FolderPlus className="h-3.5 w-3.5" /> New batch / group
            </Button>
          </div>
          {groupsExpanded && (
            <div className="grid gap-3 border-t border-ink-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setGroup('all')}
                className={`rounded-xl border p-3.5 text-left transition ${
                  group === 'all'
                    ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-100'
                    : 'border-ink-100 bg-white hover:border-ink-200'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">All Inventory</p>
                <p className="mt-1 text-lg font-bold text-ink-900">{(stats?.total ?? 0).toLocaleString('en-IN')} codes</p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {stats?.unassigned ?? 0} in-stock · {stats?.assigned ?? 0} assigned
                </p>
              </button>
              {groups.slice(0, 11).map((entry) => {
                const isActive = group === entry.name;
                return (
                  <div
                    key={entry.name}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                      isActive
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-100'
                        : 'border-ink-100 bg-white hover:border-ink-200'
                    }`}
                  >
                    <button type="button" onClick={() => setGroup(entry.name)} className="text-left">
                      <p className="truncate text-sm font-semibold text-ink-900">{entry.name}</p>
                      <p className="mt-1 text-[11px] text-ink-500">
                        <strong className="text-ink-800">{entry.count}</strong> codes ·{' '}
                        <span className="text-emerald-700">{entry.assignedCount} assigned</span> ·{' '}
                        <span>{entry.totalScans || 0} scans</span>
                      </p>
                    </button>
                    <div className="mt-2.5 flex items-center justify-end gap-1 border-t border-ink-50 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          requestZipDownload({
                            groupName: entry.name,
                            filename: `${entry.name.replace(/[^a-z0-9]+/gi, '-')}.zip`,
                          })
                        }
                        className="rounded-md px-2 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
                        title="Download Group ZIP"
                      >
                        ZIP
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenameGroup(entry)}
                        className="rounded-md px-2 py-1 text-[11px] font-semibold text-ink-600 hover:bg-ink-100"
                      >
                        Rename
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader
            icon={QrCode}
            title="Asset inventory"
            description={`${pagination.total || 0} codes match the current filters`}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput value={search} onChange={setSearch} placeholder="Code, business, batch" className="w-52" />
                <Select value={group} onChange={(event) => setGroup(event.target.value)} options={groupOptions} className="max-w-[150px]" />
                <button
                  type="button"
                  onClick={() => load({ silent: true })}
                  className="rounded-lg border border-ink-200 p-2 text-ink-500 transition hover:bg-ink-50 hover:text-ink-800"
                  title="Refresh"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            }
          />

          <div className="flex flex-wrap items-center gap-1.5 border-b border-ink-100 bg-ink-50/40 px-5 py-2">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  status === opt.value
                    ? 'bg-ink-900 text-white'
                    : 'text-ink-500 hover:bg-ink-100 hover:text-ink-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-brand-100 bg-brand-50/70 px-5 py-2.5">
              <span className="text-xs font-semibold text-brand-800">{selected.length} selected</span>
              <span className="hidden h-4 w-px bg-brand-200 sm:block" />
              <Button size="sm" variant="secondary" onClick={() => setMoveOpen(true)}>
                <Layers className="h-3.5 w-3.5" /> Move to group
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => requestZipDownload({ ids: selected, filename: `qr-selection-${selected.length}.zip` })}
                disabled={busy === 'download'}
              >
                <Download className="h-3.5 w-3.5" /> Download ZIP
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() =>
                  setConfirm({
                    title: `Delete ${selected.length} assets?`,
                    description: 'These codes will stop resolving immediately. This cannot be undone.',
                    label: 'Delete assets',
                    run: async () => {
                      const payload = await api.rawPost('/api/admin/bulk-qr/bulk-delete', { ids: selected });
                      setNotice(payload?.message || 'Assets deleted.');
                    },
                  })
                }
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-900"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            </div>
          )}

          {loading ? (
            <TableSkeleton rows={8} cols={7} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No assets match"
              description="Generate a batch, clear the filters, or assign a physical card by its printed code."
              action={
                <Button variant="brand" size="sm" onClick={() => setGenerateOpen(true)}>
                  <Plus className="h-4 w-4" /> Generate batch
                </Button>
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 bg-ink-50/50 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                      <th className="w-10 px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleSelectAll}
                          className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600 focus:ring-brand-200"
                          aria-label="Select all on this page"
                        />
                      </th>
                      <th className="px-3 py-2.5 font-semibold">Code</th>
                      <th className="px-3 py-2.5 font-semibold">Business</th>
                      <th className="px-3 py-2.5 font-semibold">Group</th>
                      <th className="px-3 py-2.5 font-semibold">Hardware</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Scans</th>
                      <th className="px-3 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.includes(item._id)}
                            onChange={() => toggleSelected(item._id)}
                            className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600 focus:ring-brand-200"
                            aria-label={`Select ${item.code}`}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1">
                            <code className="whitespace-nowrap font-mono text-[12px] font-medium text-ink-900">{item.code}</code>
                            <CopyButton value={item.code} />
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          {item.businessId?.name ? (
                            <Link
                              href={`/p/${item.businessId.slug || item.code}`}
                              target="_blank"
                              className="text-xs font-medium text-ink-800 hover:text-brand-700"
                            >
                              {item.businessId.name}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setAssignInitialCode(item.code);
                                setAssignCodeOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-dashed border-brand-300 bg-brand-50/50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                            >
                              <Plus className="h-3 w-3" /> Assign
                            </button>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex max-w-[150px] truncate rounded-md bg-ink-50 px-1.5 py-0.5 text-[11px] font-medium text-ink-600 ring-1 ring-ink-100">
                            {item.groupName}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[11px] text-ink-600">{cardTypeLabel(item.cardType)}</td>
                        <td className="px-3 py-3 text-right text-xs font-medium tabular-nums text-ink-700">
                          <div>{item.scanCount || 0}</div>
                          {item.lastScannedAt && (
                            <div className="text-[10px] font-normal text-ink-400">{formatDate(item.lastScannedAt)}</div>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <StatusPill status={item.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setAssetId(item._id)}
                              className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-700"
                              title="Preview and edit"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({
                                  title: 'Delete this asset?',
                                  description: `${item.code} will stop resolving immediately. This cannot be undone.`,
                                  label: 'Delete asset',
                                  run: async () => {
                                    await api.del(`/api/admin/bulk-qr/${item._id}`);
                                    setNotice(`Asset ${item.code} deleted.`);
                                  },
                                })
                              }
                              className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Delete asset"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                total={pagination.total}
                limit={pagination.limit}
                onChange={setPage}
              />
            </>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader
              icon={Layers}
              title="Groups"
              description={`${groups.length} group${groups.length === 1 ? '' : 's'} in the inventory`}
            />
            {groups.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-ink-400">Groups appear once you generate a batch.</p>
            ) : (
              <ul className="max-h-[420px] divide-y divide-ink-50 overflow-y-auto">
                {groups.map((entry) => (
                  <li key={entry.name} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setGroup(entry.name)}
                        className="min-w-0 text-left"
                        title="Filter by this group"
                      >
                        <p className="truncate text-sm font-medium text-ink-900 hover:text-brand-700">{entry.name}</p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {entry.assignedCount}/{entry.count} assigned · {entry.totalScans || 0} scans
                        </p>
                      </button>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            requestZipDownload({ groupName: entry.name, filename: `${entry.name.replace(/[^a-z0-9]+/gi, '-')}.zip` })
                          }
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-700"
                          title="Download group ZIP"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenameGroup(entry)}
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-700"
                          title="Rename group"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({
                              title: `Delete "${entry.name}"?`,
                              description: `This deletes ${entry.count} assets and their codes. Printed cards in this group will stop working.`,
                              label: 'Delete group',
                              run: async () => {
                                const payload = await api.rawPost('/api/admin/bulk-qr/group/delete', { groupName: entry.name });
                                setNotice(payload?.message || 'Group deleted.');
                                setGroup('all');
                              },
                            })
                          }
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete group"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${entry.count ? Math.round((entry.assignedCount / entry.count) * 100) : 0}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-ink-100 px-4 py-3">
              <Button variant="secondary" size="sm" onClick={syncBusinesses} loading={busy === 'sync'} className="w-full">
                <RefreshCw className="h-3.5 w-3.5" /> Sync owner QR codes
              </Button>
            </div>
          </Panel>

          <Panel className="p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">How it works</p>
            <ol className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-500">
              <li>
                <span className="font-semibold text-ink-800">1.</span> Generate a batch - every code is unique and permanent.
              </li>
              <li>
                <span className="font-semibold text-ink-800">2.</span> Bind a code to a business here, or let owners claim it from
                their dashboard.
              </li>
              <li>
                <span className="font-semibold text-ink-800">3.</span> Export the ZIP and print. The same code powers the QR and the
                NFC chip.
              </li>
            </ol>
          </Panel>
        </div>
      </div>

      <GenerateBatchModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        onDone={(message) => {
          setNotice(message);
          load({ silent: true });
        }}
      />
      <AssignByCodeModal
        open={assignCodeOpen}
        initialCode={assignInitialCode}
        onClose={() => {
          setAssignCodeOpen(false);
          setAssignInitialCode('');
        }}
        businesses={businesses}
        onDone={(message) => {
          setNotice(message);
          load({ silent: true });
        }}
      />
      <MoveToGroupModal
        open={moveOpen}
        count={selected.length}
        groups={groups}
        onClose={() => setMoveOpen(false)}
        onDone={moveSelected}
      />
      <RenameGroupModal
        open={Boolean(renameGroup)}
        group={renameGroup}
        onClose={() => setRenameGroup(null)}
        onDone={(message) => {
          setNotice(message);
          setGroup('all');
          load({ silent: true });
        }}
      />
      <QrAssetModal
        open={Boolean(assetId)}
        assetId={assetId}
        businesses={businesses}
        groups={groups}
        onClose={() => setAssetId('')}
        onDone={(message) => {
          setNotice(message);
          load({ silent: true });
        }}
        onRequestDelete={requestDeleteAsset}
      />

      <Modal
        open={Boolean(downloadModal)}
        onClose={() => setDownloadModal(null)}
        title="Export print artwork ZIP"
        description="Choose the artwork file format to package for printing."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDownloadModal(null)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              loading={busy === 'download'}
              onClick={() => downloadZip({ ...downloadModal, format: downloadFormat })}
            >
              <Download className="h-4 w-4" /> Download ZIP
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { value: 'png', title: 'PNG Raster', sub: '1200px crisp print' },
            { value: 'svg', title: 'SVG Vector', sub: 'Infinite scale' },
            { value: 'both', title: 'PNG + SVG', sub: 'Complete vendor pack' },
          ].map((fmt) => (
            <button
              key={fmt.value}
              type="button"
              onClick={() => setDownloadFormat(fmt.value)}
              className={`rounded-xl border p-3 text-left transition ${
                downloadFormat === fmt.value
                  ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100'
                  : 'border-ink-200 bg-white hover:border-ink-300'
              }`}
            >
              <p className="text-xs font-bold text-ink-900">{fmt.title}</p>
              <p className="mt-0.5 text-[11px] text-ink-500">{fmt.sub}</p>
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm?.title}
        description={confirm?.description}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={runConfirm} loading={busy === 'confirm'}>
              {confirm?.label || 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-600">
          This action is written to the audit log with your admin account attached.
        </p>
      </Modal>
    </div>
  );
}
