'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  KeyRound,
  Link2,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { EXPIRY_PRESETS, addDaysToDateInput, getExpiryMeta, toDateInputValue } from '@/lib/client/expiryPresets.js';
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
  Spinner,
  StatTile,
  TableSkeleton,
  formatDate,
  formatDateTime,
  inputClass,
} from '@/components/admin/AdminUI.jsx';

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'business_owner', label: 'Business owners' },
  { value: 'super_admin', label: 'Super admins' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'banned', label: 'Banned' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'expired', label: 'Expired' },
];

const BIZ_FILTER_OPTIONS = [
  { value: 'all', label: 'All accounts' },
  { value: 'with_biz', label: 'With businesses' },
  { value: 'no_biz', label: 'No businesses assigned' },
];

const ROLE_STYLES = {
  super_admin: 'bg-violet-50 text-violet-700 ring-violet-200',
  business_owner: 'bg-ink-50 text-ink-600 ring-ink-200',
};

function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

function generateRandomPassword(length = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const EMPTY_FORM = { name: '', email: '', password: '', role: 'business_owner', expiresAt: '' };

function ExpiryBadge({ expiresAt, onClick, compact = false }) {
  const meta = getExpiryMeta(expiresAt);
  const tones = {
    rose: 'border-rose-200 bg-rose-50 text-rose-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    slate: 'border-ink-200 bg-ink-50 text-ink-500',
  };
  const cls = `inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition ${tones[meta.tone]} ${
    onClick ? 'cursor-pointer hover:opacity-80' : ''
  }`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls} title="Click to change expiration date">
        <CalendarClock className="h-3 w-3 shrink-0" />
        <span>{compact && !meta.hasExpiry ? 'Set expiry' : meta.label}</span>
      </button>
    );
  }
  return (
    <span className={cls}>
      <CalendarClock className="h-3 w-3 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}

export function AccountsPage() {
  const router = useRouter();
  const { user: currentUser, setActiveBusiness } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [bizFilter, setBizFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);

  // Create Account Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);

  // Reset Password, Ban/Suspend, Expiry & Delete
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [banTarget, setBanTarget] = useState(null);
  const [banReason, setBanReason] = useState('');
  const [banning, setBanning] = useState(false);

  const [expiryTarget, setExpiryTarget] = useState(null);
  const [expiryDateValue, setExpiryDateValue] = useState('');
  const [savingExpiry, setSavingExpiry] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteOwnedBusinesses, setDeleteOwnedBusinesses] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // Deep Inspector & Edit Drawer/Modal
  const [inspectId, setInspectId] = useState('');
  const [inspectData, setInspectData] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [editDraft, setEditDraft] = useState({
    name: '',
    email: '',
    role: 'business_owner',
    isActive: true,
    isBanned: false,
    bannedReason: '',
    expiresAt: '',
  });
  const [assignBizId, setAssignBizId] = useState('');
  const [savingInspect, setSavingInspect] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');

    try {
      const payload = await api.raw('/api/admin/users', { fresh: silent });
      setUsers(Array.isArray(payload?.data) ? payload.data : []);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message || 'Unable to load accounts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openInspector = useCallback(async (userId) => {
    setInspectId(userId);
    setInspectLoading(true);
    setInspectData(null);
    setAssignBizId('');
    try {
      const data = await api.get(`/api/admin/users/${userId}`, { fresh: true });
      setInspectData(data);
      setEditDraft({
        name: data?.user?.name || '',
        email: data?.user?.email || '',
        role: data?.user?.role || 'business_owner',
        isActive: Boolean(data?.user?.isActive),
        isBanned: Boolean(data?.user?.isBanned),
        bannedReason: data?.user?.bannedReason || '',
        expiresAt: toDateInputValue(data?.user?.expiresAt),
      });
    } catch (err) {
      setError(err.message || 'Unable to load account details.');
      setInspectId('');
    } finally {
      setInspectLoading(false);
    }
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((account) => {
      const expired = getExpiryMeta(account.expiresAt).isExpired;
      if (roleFilter !== 'all' && account.role !== roleFilter) return false;
      if (statusFilter === 'active' && (!account.isActive || account.isBanned || expired)) return false;
      if (statusFilter === 'banned' && !account.isBanned) return false;
      if (statusFilter === 'suspended' && (account.isActive || account.isBanned)) return false;
      if (statusFilter === 'expired' && !expired) return false;
      if (bizFilter === 'with_biz' && !(account.businesses?.length > 0)) return false;
      if (bizFilter === 'no_biz' && account.businesses?.length > 0) return false;
      if (!term) return true;

      const haystack = [
        account.name,
        account.email,
        account.role,
        ...(account.businesses || []).flatMap((b) => [b.name, b.slug, b.qrPermanentId, b.businessCode, b.phone]),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [users, search, roleFilter, statusFilter, bizFilter]);

  const stats = useMemo(
    () => ({
      total: users.length,
      owners: users.filter((a) => a.role === 'business_owner').length,
      blocked: users.filter((a) => a.isBanned || !a.isActive).length,
      expired: users.filter((a) => getExpiryMeta(a.expiresAt).isExpired).length,
    }),
    [users]
  );

  const allSelected = filtered.length > 0 && filtered.every((u) => selectedIds.includes(u._id));

  function toggleSelectAll() {
    setSelectedIds(allSelected ? [] : filtered.map((u) => u._id));
  }

  function toggleSelected(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function createAccount(event) {
    event.preventDefault();
    setCreating(true);
    setFormError('');

    try {
      await api.post('/api/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        expiresAt: form.expiresAt || null,
      });
      setCreatedCredentials({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      setForm(EMPTY_FORM);
      setCreateOpen(false);
      await load({ silent: true });
    } catch (err) {
      setFormError(err.message || 'Unable to create the account.');
    } finally {
      setCreating(false);
    }
  }

  async function saveInspectorChanges(extra = {}) {
    if (!inspectId) return;
    setSavingInspect(true);
    setError('');
    try {
      const updated = await api.put(`/api/admin/users/${inspectId}`, {
        ...editDraft,
        expiresAt: editDraft.expiresAt || null,
        ...extra,
      });
      setInspectData(updated);
      setAssignBizId('');
      setNotice('Account details updated.');
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to update account.');
    } finally {
      setSavingInspect(false);
    }
  }

  async function confirmBanToggle() {
    if (!banTarget) return;
    setBanning(true);
    setError('');

    const currentlyBlocked = Boolean(banTarget.isBanned || !banTarget.isActive);
    try {
      await api.put(`/api/admin/users/${banTarget._id}/status`, {
        action: currentlyBlocked ? 'unban' : 'ban',
        bannedReason: currentlyBlocked ? '' : banReason.trim(),
      });
      setNotice(
        currentlyBlocked
          ? `${banTarget.email} has been unbanned and reactivated.`
          : `${banTarget.email} has been banned.`
      );
      setBanTarget(null);
      setBanReason('');
      await load({ silent: true });
      if (inspectId === banTarget._id) {
        await openInspector(banTarget._id);
      }
    } catch (err) {
      setError(err.message || 'Unable to update ban status.');
    } finally {
      setBanning(false);
    }
  }

  async function saveQuickExpiry() {
    if (!expiryTarget) return;
    setSavingExpiry(true);
    setError('');
    try {
      await api.put(`/api/admin/users/${expiryTarget._id}`, {
        expiresAt: expiryDateValue || null,
      });
      setNotice(
        expiryDateValue
          ? `Expiration date for ${expiryTarget.email} set to ${expiryDateValue}.`
          : `Expiration removed for ${expiryTarget.email}.`
      );
      setExpiryTarget(null);
      await load({ silent: true });
      if (inspectId === expiryTarget._id) {
        await openInspector(expiryTarget._id);
      }
    } catch (err) {
      setError(err.message || 'Unable to update expiration date.');
    } finally {
      setSavingExpiry(false);
    }
  }

  async function confirmDeleteUser() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await api.delete(`/api/admin/users/${deleteTarget._id}?deleteBusinesses=${deleteOwnedBusinesses ? 'true' : 'false'}`);
      setNotice(`Permanently deleted account ${deleteTarget.email}.`);
      if (inspectId === deleteTarget._id) {
        setInspectId('');
        setInspectData(null);
      }
      setDeleteTarget(null);
      setDeleteOwnedBusinesses(false);
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to delete account.');
    } finally {
      setDeleting(false);
    }
  }

  async function bulkStatusChange(targetBan) {
    const actionable = selectedIds.filter((id) => String(id) !== String(currentUser?._id));
    if (!actionable.length) return;
    setBusy('bulk');
    try {
      await Promise.all(
        actionable.map((id) =>
          api.put(`/api/admin/users/${id}/status`, { action: targetBan ? 'ban' : 'unban' })
        )
      );
      setNotice(`${actionable.length} account(s) ${targetBan ? 'banned' : 'unbanned / activated'}.`);
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Bulk update failed.');
    } finally {
      setBusy('');
    }
  }

  async function bulkDeleteUsers() {
    const actionable = selectedIds.filter((id) => String(id) !== String(currentUser?._id));
    if (!actionable.length) return;
    setBusy('bulk');
    try {
      await Promise.all(
        actionable.map((id) => api.delete(`/api/admin/users/${id}?deleteBusinesses=false`))
      );
      setBulkDeleteOpen(false);
      setNotice(`Deleted ${actionable.length} account(s). Linked businesses safely retained.`);
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Bulk delete failed.');
    } finally {
      setBusy('');
    }
  }

  async function resetPassword() {
    if (!resetTarget) return;
    setResetting(true);
    setError('');

    try {
      await api.put(`/api/admin/users/${resetTarget._id}/password`, { newPassword });
      setCreatedCredentials({
        name: resetTarget.name,
        email: resetTarget.email,
        password: newPassword,
        role: resetTarget.role,
        isReset: true,
      });
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(err.message || 'Unable to reset this password.');
    } finally {
      setResetting(false);
    }
  }

  function exportCsv() {
    if (!filtered.length) return;
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Name', 'Email', 'Role', 'Status', 'Expires_At', 'Businesses_Count', 'Linked_Businesses', 'Joined_Date'];
    const rows = filtered.map((u) => [
      u.name,
      u.email,
      u.role,
      u.isBanned ? 'Banned' : !u.isActive ? 'Suspended' : getExpiryMeta(u.expiresAt).isExpired ? 'Expired' : 'Active',
      u.expiresAt ? new Date(u.expiresAt).toISOString().split('T')[0] : 'Never',
      u.businesses?.length || 0,
      (u.businesses || []).map((b) => `${b.name} (/${b.slug})`).join('; '),
      u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `outpresence-accounts-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filtered.length} account records to CSV.`);
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access control & Tenant Inspection"
        title="Accounts & Owners Hub"
        description="Inspect every user account, linked businesses, subscriptions, security logs, passwords, and ownership assignments from one place."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button variant="secondary" onClick={() => load({ silent: true })} disabled={loading}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button variant="brand" onClick={() => setCreateOpen(true)}>
              <UserPlus className="h-4 w-4" /> New account
            </Button>
          </div>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total accounts" value={stats.total} icon={Users} tone="brand" />
        <StatTile label="Business owners" value={stats.owners} icon={ShieldCheck} tone="emerald" />
        <StatTile label="Banned / Suspended" value={stats.blocked} icon={Ban} tone="rose" />
        <StatTile label="Expired accounts" value={stats.expired} icon={CalendarClock} tone="amber" />
      </div>

      <Panel>
        <PanelHeader
          icon={Users}
          title="Directory"
          description={`${filtered.length} of ${users.length} accounts · Click any row or eye icon to inspect everything`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Name, email, business, QR code"
                className="w-60"
              />
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} options={ROLE_OPTIONS} />
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={STATUS_OPTIONS} />
              <Select value={bizFilter} onChange={(e) => setBizFilter(e.target.value)} options={BIZ_FILTER_OPTIONS} />
            </div>
          }
        />

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-brand-100 bg-brand-50/70 px-5 py-2.5 text-xs">
            <span className="font-semibold text-brand-900">{selectedIds.length} selected</span>
            <Button size="sm" variant="secondary" loading={busy === 'bulk'} onClick={() => bulkStatusChange(false)}>
              Unban / Activate
            </Button>
            <Button size="sm" variant="secondary" loading={busy === 'bulk'} onClick={() => bulkStatusChange(true)}>
              Ban selected
            </Button>
            <Button size="sm" variant="danger" loading={busy === 'bulk'} onClick={() => setBulkDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete selected
            </Button>
            <button type="button" onClick={() => setSelectedIds([])} className="ml-auto font-semibold text-ink-600 hover:underline">
              Clear
            </button>
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={7} cols={8} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No accounts match"
            description="Adjust the filters, or provision a new owner with the button above."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/50 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                  <th className="w-10 px-4 py-2.5">
                    <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="h-3.5 w-3.5 rounded" />
                  </th>
                  <th className="px-4 py-2.5 font-semibold">Account</th>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">Linked Businesses & Codes</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Expires</th>
                  <th className="px-4 py-2.5 font-semibold">Joined</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => {
                  const isSelf = String(account._id) === String(currentUser?._id);
                  const expiryMeta = getExpiryMeta(account.expiresAt);
                  const isBlocked = Boolean(account.isBanned || !account.isActive);
                  return (
                    <tr key={account._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(account._id)}
                          onChange={() => toggleSelected(account._id)}
                          className="h-3.5 w-3.5 rounded"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => openInspector(account._id)} className="flex items-center gap-3 text-left">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-100 text-[11px] font-bold text-ink-600">
                            {initials(account.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink-900 hover:text-brand-700">
                              {account.name}
                              {isSelf && (
                                <span className="ml-2 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                                  you
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[11px] text-ink-400">{account.email}</p>
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${ROLE_STYLES[account.role] || ROLE_STYLES.business_owner
                            }`}
                        >
                          {account.role === 'super_admin' ? 'Super admin' : 'Business owner'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {account.businesses?.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {account.businesses.slice(0, 2).map((business) => (
                              <div key={business._id} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-100 bg-ink-50 px-2 py-0.5 text-[11px]">
                                <Link href={`/p/${business.slug}`} target="_blank" className="font-semibold text-ink-800 hover:text-brand-700">
                                  {business.name}
                                </Link>
                                {business.qrPermanentId && (
                                  <code className="font-mono text-[10px] text-ink-400">{business.qrPermanentId}</code>
                                )}
                              </div>
                            ))}
                            {account.businesses.length > 2 && (
                              <button
                                type="button"
                                onClick={() => openInspector(account._id)}
                                className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700"
                              >
                                +{account.businesses.length - 2} more
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openInspector(account._id)}
                            className="text-[11px] font-medium text-amber-600 hover:underline"
                          >
                            + Assign business
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {account.isBanned ? (
                          <span
                            title={account.bannedReason || 'Account banned by admin'}
                            className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200"
                          >
                            <Ban className="h-3 w-3" />
                            Banned
                          </span>
                        ) : !account.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Suspended
                          </span>
                        ) : expiryMeta.isExpired ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <ExpiryBadge
                          expiresAt={account.expiresAt}
                          compact
                          onClick={() => {
                            setExpiryTarget(account);
                            setExpiryDateValue(toDateInputValue(account.expiresAt));
                          }}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-500">{formatDate(account.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openInspector(account._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50"
                            title="Inspect everything for this account"
                          >
                            <Eye className="h-3.5 w-3.5" /> Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExpiryTarget(account);
                              setExpiryDateValue(toDateInputValue(account.expiresAt));
                            }}
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-amber-50 hover:text-amber-700"
                            title="Set / change expiration date"
                          >
                            <CalendarClock className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(account);
                              setNewPassword('');
                            }}
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-700"
                            title="Reset password"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || busy === account._id}
                            onClick={() => {
                              setBanTarget(account);
                              setBanReason(account.bannedReason || '');
                            }}
                            className={`rounded-lg p-1.5 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                              !isBlocked
                                ? 'text-ink-400 hover:bg-rose-50 hover:text-rose-600'
                                : 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                            title={!isBlocked ? 'Ban account' : 'Unban & reactivate account'}
                          >
                            {!isBlocked ? <Ban className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || busy === account._id}
                            onClick={() => {
                              setDeleteTarget(account);
                              setDeleteOwnedBusinesses(false);
                            }}
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Delete account"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Deep Account Inspector & Ownership Modal */}
      <Modal
        open={Boolean(inspectId)}
        onClose={() => setInspectId('')}
        wide
        title={inspectData?.user ? `Account Inspector: ${inspectData.user.name}` : 'Loading account details...'}
        description={inspectData?.user ? `${inspectData.user.email} · ID: ${inspectData.user._id}` : ''}
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {inspectData?.user && String(inspectData.user._id) !== String(currentUser?._id) && (
                <>
                  <Button
                    variant={inspectData.user.isBanned || !inspectData.user.isActive ? 'success' : 'secondary'}
                    onClick={() => {
                      setBanTarget(inspectData.user);
                      setBanReason(inspectData.user.bannedReason || '');
                    }}
                  >
                    {inspectData.user.isBanned || !inspectData.user.isActive ? (
                      <>
                        <ShieldCheck className="h-4 w-4" /> Unban
                      </>
                    ) : (
                      <>
                        <Ban className="h-4 w-4" /> Ban
                      </>
                    )}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setDeleteTarget(inspectData.user);
                      setDeleteOwnedBusinesses(false);
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setInspectId('')}>
                Close
              </Button>
              {inspectData && (
                <Button variant="brand" onClick={() => saveInspectorChanges()} loading={savingInspect}>
                  Save Account Changes
                </Button>
              )}
            </div>
          </div>
        }
      >
        {inspectLoading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-500">
            <Spinner /> Loading linked businesses, subscriptions & security logs...
          </div>
        ) : inspectData ? (
          <div className="space-y-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-4 gap-2.5 text-center">
              {[
                { label: 'Businesses', val: inspectData.stats?.businessCount ?? 0 },
                { label: 'QR Scans', val: inspectData.stats?.scanCount ?? 0 },
                { label: 'AI Drafts', val: inspectData.stats?.draftCount ?? 0 },
                { label: 'Audit Logs', val: inspectData.stats?.auditCount ?? 0 },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-ink-100 bg-ink-50/70 p-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{s.label}</p>
                  <p className="mt-0.5 text-lg font-bold text-ink-900">{s.val}</p>
                </div>
              ))}
            </div>

            {/* Editable Profile & Role */}
            <div className="grid gap-3 rounded-xl border border-ink-100 bg-white p-4 sm:grid-cols-2">
              <Field label="Full Name">
                <input
                  className={inputClass}
                  value={editDraft.name}
                  onChange={(e) => setEditDraft((p) => ({ ...p, name: e.target.value }))}
                />
              </Field>
              <Field label="Email Address">
                <input
                  type="email"
                  className={inputClass}
                  value={editDraft.email}
                  onChange={(e) => setEditDraft((p) => ({ ...p, email: e.target.value }))}
                />
              </Field>
              <Field label="Account Role">
                <select
                  className={inputClass}
                  value={editDraft.role}
                  onChange={(e) => setEditDraft((p) => ({ ...p, role: e.target.value }))}
                >
                  <option value="business_owner">Business owner</option>
                  <option value="super_admin">Super admin</option>
                </select>
              </Field>
              <Field label="Account Status">
                <select
                  className={inputClass}
                  value={editDraft.isBanned ? 'banned' : editDraft.isActive ? 'active' : 'suspended'}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEditDraft((p) => ({
                      ...p,
                      isBanned: val === 'banned',
                      isActive: val === 'active',
                    }));
                  }}
                >
                  <option value="active">Active (Can Sign In)</option>
                  <option value="banned">Banned (Blocked)</option>
                  <option value="suspended">Suspended (Blocked)</option>
                </select>
              </Field>
              <div className="sm:col-span-2 space-y-2 rounded-xl border border-ink-100 bg-ink-50/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-700">Account Expiration Date</span>
                  <div className="flex flex-wrap gap-1">
                    {EXPIRY_PRESETS.map((preset) => (
                      <button
                        key={preset.days}
                        type="button"
                        onClick={() => setEditDraft((p) => ({ ...p, expiresAt: addDaysToDateInput(preset.days) }))}
                        className="rounded border border-ink-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
                      >
                        {preset.label}
                      </button>
                    ))}
                    {editDraft.expiresAt && (
                      <button
                        type="button"
                        onClick={() => setEditDraft((p) => ({ ...p, expiresAt: '' }))}
                        className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                      >
                        Clear (Never)
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="date"
                  className={`${inputClass} max-w-[220px] bg-white`}
                  value={editDraft.expiresAt}
                  onChange={(e) => setEditDraft((p) => ({ ...p, expiresAt: e.target.value }))}
                />
                {editDraft.isBanned && (
                  <input
                    className={`${inputClass} bg-white`}
                    value={editDraft.bannedReason}
                    onChange={(e) => setEditDraft((p) => ({ ...p, bannedReason: e.target.value }))}
                    placeholder="Optional ban reason (shown when user tries to log in)"
                  />
                )}
              </div>
            </div>

            {/* Owned Businesses + Assign New */}
            <div className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-700">
                  <Building2 className="h-3.5 w-3.5 text-brand-600" /> Owned / Linked Businesses ({inspectData.businesses?.length || 0})
                </h3>
                <div className="flex items-center gap-1.5">
                  <select
                    value={assignBizId}
                    onChange={(e) => setAssignBizId(e.target.value)}
                    className="max-w-[210px] rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs"
                  >
                    <option value="">+ Assign existing business...</option>
                    {(inspectData.allBusinesses || []).map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} (/{b.slug})
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!assignBizId}
                    loading={savingInspect}
                    onClick={() => saveInspectorChanges({ assignBusinessId: assignBizId })}
                  >
                    <Link2 className="h-3.5 w-3.5" /> Assign
                  </Button>
                </div>
              </div>

              {!(inspectData.businesses || []).length ? (
                <p className="py-4 text-center text-xs text-ink-400">No businesses attached to this account yet.</p>
              ) : (
                <div className="space-y-2">
                  {inspectData.businesses.map((biz) => (
                    <div
                      key={biz._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 bg-white p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-ink-900">{biz.name}</span>
                          {biz.subscription?.planId?.name && (
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                              {biz.subscription.planId.name}
                            </span>
                          )}
                          <ExpiryBadge expiresAt={biz.expiresAt || biz.subscription?.currentPeriodEnd} />
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-500">
                          /p/{biz.slug} · ID: {biz.businessCode || biz.slug} · QR: {biz.qrPermanentId || 'none'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveBusiness(biz);
                            setInspectId('');
                            router.push('/dashboard');
                          }}
                          className="rounded-lg border border-ink-200 px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50"
                        >
                          Dashboard
                        </button>
                        <Link
                          href={`/admin/onboarding?businessId=${biz._id}`}
                          className="rounded-lg border border-ink-200 px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/admin/studio?businessId=${biz._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                        >
                          <Palette className="h-3 w-3" /> Studio
                        </Link>
                        <Link
                          href={`/p/${biz.slug}`}
                          target="_blank"
                          className="rounded-lg p-1 text-ink-500 hover:text-brand-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Security & Audit Log for User */}
            <div className="space-y-2 rounded-xl border border-ink-100 bg-white p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-700">
                <Activity className="h-3.5 w-3.5 text-brand-600" /> Recent Account Activity ({inspectData.recentLogs?.length || 0})
              </h3>
              {!(inspectData.recentLogs || []).length ? (
                <p className="py-3 text-center text-xs text-ink-400">No security or admin events recorded yet.</p>
              ) : (
                <ul className="max-h-40 divide-y divide-ink-50 overflow-y-auto text-xs">
                  {inspectData.recentLogs.map((log) => (
                    <li key={log._id} className="flex items-center justify-between gap-2 py-2">
                      <span className="font-medium capitalize text-ink-800">{log.action.replace(/_/g, ' ').toLowerCase()}</span>
                      <span className="text-[11px] text-ink-400">
                        {log.ipAddress || 'internal'} · {formatDateTime(log.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Provision Account Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setFormError('');
        }}
        title="Provision a new account"
        description="The person can sign in immediately at /login with this password."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={createAccount} loading={creating} disabled={!form.name || !form.email || !form.password}>
              <CheckCircle2 className="h-4 w-4" /> Create account
            </Button>
          </>
        }
      >
        <form onSubmit={createAccount} className="space-y-3.5">
          {formError && <Alert tone="error">{formError}</Alert>}
          <Field label="Full name">
            <input
              className={inputClass}
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Priya Sharma"
              autoFocus
            />
          </Field>
          <Field label="Email address">
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="priya@cafe.com"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-700">Password</span>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, password: generateRandomPassword(10) }))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                >
                  <Sparkles className="h-3 w-3" /> Generate
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  className={`${inputClass} font-mono`}
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder="Temporary password"
                />
                {form.password && <CopyButton value={form.password} />}
              </div>
              <p className="mt-1 text-[11px] text-ink-400">Minimum 6 characters.</p>
            </div>
            <Field label="Role">
              <select
                className={inputClass}
                value={form.role}
                onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
              >
                <option value="business_owner">Business owner</option>
                <option value="super_admin">Super admin</option>
              </select>
            </Field>
          </div>
          <div className="space-y-2 rounded-xl border border-ink-100 bg-ink-50/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-700">Account Expiration Date (Optional)</span>
              <div className="flex flex-wrap gap-1">
                {EXPIRY_PRESETS.map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, expiresAt: addDaysToDateInput(preset.days) }))}
                    className="rounded border border-ink-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-700 hover:border-brand-400"
                  >
                    {preset.label}
                  </button>
                ))}
                {form.expiresAt && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, expiresAt: '' }))}
                    className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                  >
                    Never
                  </button>
                )}
              </div>
            </div>
            <input
              type="date"
              className={`${inputClass} max-w-[210px] bg-white`}
              value={form.expiresAt}
              onChange={(event) => setForm((prev) => ({ ...prev, expiresAt: event.target.value }))}
            />
          </div>
        </form>
      </Modal>

      {/* Credentials Ready Bundle Modal (after Create or Reset) */}
      <Modal
        open={Boolean(createdCredentials)}
        onClose={() => setCreatedCredentials(null)}
        title={createdCredentials?.isReset ? 'Password Updated — Share Login' : 'Account Ready — Share Login'}
        description="Copy these credentials cleanly in one click to send to the owner on WhatsApp or email."
        footer={
          <Button variant="brand" onClick={() => setCreatedCredentials(null)}>
            Done
          </Button>
        }
      >
        {createdCredentials && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-950">
              <p>Login URL: <strong className="font-mono">{origin}/login</strong></p>
              <p className="mt-1">Email: <strong className="font-mono">{createdCredentials.email}</strong></p>
              <p className="mt-1">Password: <strong className="font-mono">{createdCredentials.password}</strong></p>
            </div>
            <CopyButton
              label="Copy Full Login Credentials"
              value={`OutPresence Portal Login\nURL: ${origin}/login\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`}
              className="w-full justify-center border border-ink-200 py-2 font-semibold text-ink-800"
            />
          </div>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset password"
        description={resetTarget ? `Set a new password for ${resetTarget.email}.` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={resetPassword} loading={resetting} disabled={newPassword.length < 6}>
              Update password
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-700">New password</span>
            <button
              type="button"
              onClick={() => setNewPassword(generateRandomPassword(10))}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" /> Generate strong password
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              className={`${inputClass} font-mono`}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="New password"
              autoFocus
            />
            {newPassword && <CopyButton value={newPassword} />}
          </div>
          <p className="text-[11px] text-ink-400">At least 6 characters. You&apos;ll get a copyable handoff card right after saving.</p>
        </div>
      </Modal>

      {/* Set / Edit Account Expiration Date Modal */}
      <Modal
        open={Boolean(expiryTarget)}
        onClose={() => setExpiryTarget(null)}
        title="Set Account Expiration Date"
        description={expiryTarget ? `Control when ${expiryTarget.email}'s portal access expires.` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setExpiryTarget(null)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={saveQuickExpiry} loading={savingExpiry}>
              <CalendarClock className="h-4 w-4" /> Save Expiration Date
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {EXPIRY_PRESETS.map((preset) => (
              <button
                key={preset.days}
                type="button"
                onClick={() => setExpiryDateValue(addDaysToDateInput(preset.days))}
                className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setExpiryDateValue('')}
              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              No Expiry (Unlimited)
            </button>
          </div>
          <Field label="Expiration date">
            <input
              type="date"
              className={inputClass}
              value={expiryDateValue}
              onChange={(e) => setExpiryDateValue(e.target.value)}
            />
          </Field>
          <p className="text-xs text-ink-500">
            Once expired, the owner cannot log in until you extend the date or clear expiration.
          </p>
        </div>
      </Modal>

      {/* Ban / Unban Confirmation Modal */}
      <Modal
        open={Boolean(banTarget)}
        onClose={() => {
          setBanTarget(null);
          setBanReason('');
        }}
        title={banTarget && (banTarget.isBanned || !banTarget.isActive) ? 'Unban & Reactivate Account' : 'Ban Account'}
        description={
          banTarget
            ? banTarget.isBanned || !banTarget.isActive
              ? `${banTarget.email} will regain login and dashboard access immediately.`
              : `${banTarget.email} will be blocked from signing in and using any API routes immediately.`
            : ''
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setBanTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={banTarget && (banTarget.isBanned || !banTarget.isActive) ? 'success' : 'danger'}
              onClick={confirmBanToggle}
              loading={banning}
            >
              {banTarget && (banTarget.isBanned || !banTarget.isActive) ? (
                <>
                  <ShieldCheck className="h-4 w-4" /> Unban Account
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4" /> Ban Account
                </>
              )}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {banTarget && !(banTarget.isBanned || !banTarget.isActive) ? (
            <Field label="Ban Reason (Optional)">
              <input
                className={inputClass}
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="e.g. Payment overdue, policy violation, compromised device"
                autoFocus
              />
            </Field>
          ) : (
            <p className="text-sm text-ink-600">
              All linked businesses and QR codes remain preserved.
            </p>
          )}
        </div>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Permanently Delete Account"
        description={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name} (${deleteTarget.email})? This cannot be undone.`
            : ''
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteUser} loading={deleting}>
              <Trash2 className="h-4 w-4" /> Delete Account
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-ink-600">
          {deleteTarget?.businesses?.length > 0 ? (
            <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-semibold">
                This account owns {deleteTarget.businesses.length} business(es):
              </p>
              <ul className="list-disc pl-4 space-y-0.5">
                {deleteTarget.businesses.map((b) => (
                  <li key={b._id}>{b.name} (`/p/${b.slug}`)</li>
                ))}
              </ul>
              <label className="mt-2 flex items-start gap-2 pt-1 font-semibold text-rose-800">
                <input
                  type="checkbox"
                  checked={deleteOwnedBusinesses}
                  onChange={(e) => setDeleteOwnedBusinesses(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-rose-300 text-rose-600"
                />
                <span>
                  Also permanently delete their linked businesses, mini-sites & reviews (leave unchecked to transfer ownership to your admin account so live QR codes keep working)
                </span>
              </label>
            </div>
          ) : (
            <p>This account has no linked businesses and will be removed cleanly from the database.</p>
          )}
        </div>
      </Modal>

      {/* Bulk Delete Confirmation Modal */}
      <Modal
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        title="Delete Selected Accounts"
        description={`Delete ${selectedIds.filter((id) => String(id) !== String(currentUser?._id)).length} selected account(s)? Your own currently signed-in account will be skipped automatically.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBulkDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={bulkDeleteUsers} loading={busy === 'bulk'}>
              <Trash2 className="h-4 w-4" /> Confirm Delete Selected
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">
          Any businesses owned by deleted users will safely transfer to your super admin account so printed QR stands remain online.
        </p>
      </Modal>
    </div>
  );
}
