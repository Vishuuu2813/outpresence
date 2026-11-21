'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  KeyRound,
  Power,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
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

function generateRandomPassword(length = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'business_owner', label: 'Business owners' },
  { value: 'super_admin', label: 'Super admins' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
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

const EMPTY_FORM = { name: '', email: '', password: '', role: 'business_owner' };

export function AccountsPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspending, setSuspending] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');

    try {
      const payload = await api.raw('/api/admin/users', { fresh: silent });
      setUsers(Array.isArray(payload?.data) ? payload.data : []);
    } catch (err) {
      setError(err.message || 'Unable to load accounts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((account) => {
      if (roleFilter !== 'all' && account.role !== roleFilter) return false;
      if (statusFilter === 'active' && !account.isActive) return false;
      if (statusFilter === 'suspended' && account.isActive) return false;
      if (!term) return true;

      const haystack = [
        account.name,
        account.email,
        ...(account.businesses || []).map((business) => business.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [users, search, roleFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      total: users.length,
      owners: users.filter((account) => account.role === 'business_owner').length,
      admins: users.filter((account) => account.role === 'super_admin').length,
      suspended: users.filter((account) => !account.isActive).length,
    }),
    [users]
  );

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
      });
      setNotice(`Account created for ${form.email.trim()}. Share the password securely.`);
      setForm(EMPTY_FORM);
      setCreateOpen(false);
      await load({ silent: true });
    } catch (err) {
      setFormError(err.message || 'Unable to create the account.');
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus() {
    if (!suspendTarget) return;
    setSuspending(true);
    setError('');

    try {
      await api.put(`/api/admin/users/${suspendTarget._id}/status`, {
        isActive: !suspendTarget.isActive,
      });
      setNotice(`${suspendTarget.email} is now ${suspendTarget.isActive ? 'suspended' : 'active'}.`);
      setSuspendTarget(null);
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to update this account.');
    } finally {
      setSuspending(false);
    }
  }

  async function resetPassword() {
    if (!resetTarget) return;
    setResetting(true);
    setError('');

    try {
      await api.put(`/api/admin/users/${resetTarget._id}/password`, { newPassword });
      setNotice(`Password updated for ${resetTarget.email}. Old sessions keep working until they expire.`);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(err.message || 'Unable to reset this password.');
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access control"
        title="Accounts"
        description="Provision every login yourself. There is no public signup - owners and admins are created here."
        actions={
          <>
            <Button variant="secondary" onClick={() => load({ silent: true })} disabled={loading}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button variant="brand" onClick={() => setCreateOpen(true)}>
              <UserPlus className="h-4 w-4" /> New account
            </Button>
          </>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total accounts" value={stats.total} icon={Users} tone="brand" />
        <StatTile label="Business owners" value={stats.owners} icon={ShieldCheck} tone="emerald" />
        <StatTile label="Super admins" value={stats.admins} icon={KeyRound} tone="violet" />
        <StatTile label="Suspended" value={stats.suspended} icon={UserX} tone="rose" />
      </div>

      <Panel>
        <PanelHeader
          icon={Users}
          title="Directory"
          description={`${filtered.length} of ${users.length} accounts`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, business" className="w-56" />
              <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} options={ROLE_OPTIONS} />
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} options={STATUS_OPTIONS} />
            </div>
          }
        />

        {loading ? (
          <TableSkeleton rows={7} cols={6} />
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
                  <th className="px-5 py-2.5 font-semibold">Account</th>
                  <th className="px-5 py-2.5 font-semibold">Role</th>
                  <th className="px-5 py-2.5 font-semibold">Businesses</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 font-semibold">Joined</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => {
                  const isSelf = String(account._id) === String(currentUser?._id);
                  return (
                    <tr key={account._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-100 text-[11px] font-bold text-ink-600">
                            {initials(account.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink-900">
                              {account.name}
                              {isSelf && (
                                <span className="ml-2 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                                  you
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[11px] text-ink-400">{account.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                            ROLE_STYLES[account.role] || ROLE_STYLES.business_owner
                          }`}
                        >
                          {account.role === 'super_admin' ? 'Super admin' : 'Business owner'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {account.businesses?.length ? (
                          <div className="flex flex-wrap gap-1">
                            {account.businesses.slice(0, 3).map((business) => (
                              <Link
                                key={business._id}
                                href={`/p/${business.slug}`}
                                target="_blank"
                                className="rounded-md bg-ink-50 px-1.5 py-0.5 text-[11px] font-medium text-ink-600 ring-1 ring-ink-100 hover:text-brand-700"
                              >
                                {business.name}
                              </Link>
                            ))}
                            {account.businesses.length > 3 && (
                              <span className="rounded-md bg-ink-50 px-1.5 py-0.5 text-[11px] text-ink-400">
                                +{account.businesses.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-ink-400">None</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                            account.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-rose-50 text-rose-700 ring-rose-200'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${account.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          />
                          {account.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-ink-500">{formatDate(account.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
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
                            onClick={() => setSuspendTarget(account)}
                            className={`rounded-lg p-1.5 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                              account.isActive
                                ? 'text-ink-400 hover:bg-rose-50 hover:text-rose-600'
                                : 'text-emerald-500 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                            title={account.isActive ? 'Suspend account' : 'Reactivate account'}
                          >
                            <Power className="h-4 w-4" />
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

      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setFormError('');
        }}
        title="Provision a new account"
        description="The person can sign in immediately at /login with this password. Ask them to change it from Settings."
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
        </form>
      </Modal>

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
          <p className="text-[11px] text-ink-400">At least 6 characters. Share this password securely with the user.</p>
        </div>
      </Modal>

      <Modal
        open={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        title={suspendTarget?.isActive ? 'Suspend account' : 'Reactivate account'}
        description={
          suspendTarget
            ? `${suspendTarget.email} will ${
                suspendTarget.isActive ? 'lose access immediately' : 'regain access immediately'
              }. Their data stays intact.`
            : ''
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setSuspendTarget(null)}>
              Cancel
            </Button>
            <Button variant={suspendTarget?.isActive ? 'danger' : 'success'} onClick={toggleStatus} loading={suspending}>
              {suspendTarget?.isActive ? 'Suspend' : 'Reactivate'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-600">
          Use this when a subscription lapses or a device is lost. The account can be reactivated at any time.
        </p>
      </Modal>
    </div>
  );
}
