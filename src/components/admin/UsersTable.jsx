'use client';

import { Fragment, useState } from 'react';
import { KeyRound, Power } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Badge } from '@/components/ui/Badge.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Input } from '@/components/ui/Input.jsx';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function UsersTable({ users, loading, onChanged, onNotice, onError }) {
  const [busyId, setBusyId] = useState('');
  const [resetFor, setResetFor] = useState('');
  const [resetPassword, setResetPassword] = useState('');

  function closeReset() {
    setResetFor('');
    setResetPassword('');
  }

  async function toggleStatus(user) {
    setBusyId(user._id);
    onError?.('');

    try {
      await api.put(`/api/admin/users/${user._id}/status`, { isActive: !user.isActive });
      onNotice?.(`${user.email} is now ${user.isActive ? 'suspended' : 'active'}.`);
      await onChanged?.();
    } catch (error) {
      onError?.(error.message || 'Unable to update this account.');
    } finally {
      setBusyId('');
    }
  }

  async function submitReset(user) {
    if (resetPassword.length < 6) {
      onError?.('Password must be at least 6 characters long.');
      return;
    }

    setBusyId(user._id);
    onError?.('');

    try {
      await api.put(`/api/admin/users/${user._id}/password`, { newPassword: resetPassword });
      closeReset();
      onNotice?.(`Password updated for ${user.email}.`);
    } catch (error) {
      onError?.(error.message || 'Unable to reset this password.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-ink-900">Accounts</h3>
          <p className="mt-1 text-sm text-ink-500">
            {loading ? 'Loading accounts…' : `${users.length} account${users.length === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>

      <div className="mt-4 -mx-6 overflow-x-auto border-t border-ink-100">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink-100 bg-ink-50/60 text-[11px] uppercase tracking-wider text-ink-400">
              <th className="px-6 py-3 font-semibold">Account</th>
              <th className="px-3 py-3 font-semibold">Role</th>
              <th className="px-3 py-3 font-semibold">Businesses</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Joined</th>
              <th className="px-6 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-ink-500">
                  No accounts yet. Create the first one above.
                </td>
              </tr>
            )}

            {users.map((user) => (
              <Fragment key={user._id}>
                <tr className="border-b border-ink-100/70 last:border-0">
                  <td className="px-6 py-3">
                    <p className="font-medium text-ink-900">{user.name}</p>
                    <p className="text-xs text-ink-500">{user.email}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={user.role === 'super_admin' ? 'brand' : 'neutral'}>
                      {user.role === 'super_admin' ? 'Super admin' : 'Owner'}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-ink-600">{user.businesses?.length || 0}</td>
                  <td className="px-3 py-3">
                    <Badge tone={user.isActive ? 'green' : 'red'}>
                      {user.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-ink-600">{formatDate(user.createdAt)}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={Power}
                        disabled={busyId === user._id}
                        onClick={() => toggleStatus(user)}
                      >
                        {user.isActive ? 'Suspend' : 'Activate'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={KeyRound}
                        disabled={busyId === user._id}
                        onClick={() => {
                          onError?.('');
                          setResetFor(resetFor === user._id ? '' : user._id);
                          setResetPassword('');
                        }}
                      >
                        Password
                      </Button>
                    </div>
                  </td>
                </tr>

                {resetFor === user._id && (
                  <tr className="border-b border-ink-100 bg-ink-50/40 last:border-0">
                    <td colSpan={6} className="px-6 py-4">
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          submitReset(user);
                        }}
                        className="flex flex-wrap items-end gap-3"
                      >
                        <div className="min-w-[240px] flex-1">
                          <Input
                            label={`New password for ${user.email}`}
                            type="password"
                            minLength={6}
                            required
                            autoComplete="new-password"
                            value={resetPassword}
                            onChange={(event) => setResetPassword(event.target.value)}
                          />
                        </div>
                        <Button type="submit" size="md" loading={busyId === user._id}>
                          Save password
                        </Button>
                        <Button type="button" size="md" variant="ghost" onClick={closeReset}>
                          Cancel
                        </Button>
                      </form>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersTable;
