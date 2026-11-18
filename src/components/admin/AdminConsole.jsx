'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CreditCard,
  MessageSquare,
  MousePointerClick,
  QrCode,
  Users,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Card, StatCard } from '@/components/ui/Card.jsx';
import { CreateAccountForm } from './CreateAccountForm.jsx';
import { ChangePasswordCard } from './ChangePasswordCard.jsx';
import { UsersTable } from './UsersTable.jsx';

const METRICS = [
  { key: 'totalBusinesses', label: 'Businesses', icon: Building2, tone: 'brand' },
  { key: 'totalUsers', label: 'Accounts', icon: Users, tone: 'neutral' },
  { key: 'totalReviewsDrafted', label: 'Reviews drafted', icon: MessageSquare, tone: 'green' },
  { key: 'totalQrScans', label: 'QR scans', icon: QrCode, tone: 'amber' },
  { key: 'totalGoogleClicks', label: 'Google clicks', icon: MousePointerClick, tone: 'brand' },
  { key: 'activeSubscriptions', label: 'Active plans', icon: CreditCard, tone: 'green' },
];

export function AdminConsole() {
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const [overview, accounts] = await Promise.all([
        api.get('/api/admin/overview'),
        api.get('/api/admin/users'),
      ]);
      setMetrics(overview?.metrics || null);
      setUsers(Array.isArray(accounts) ? accounts : []);
    } catch (err) {
      setError(err.message || 'Unable to load the admin console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reportError = useCallback((message) => {
    setNotice('');
    setError(message);
  }, []);

  const reportNotice = useCallback((message) => {
    setError('');
    setNotice(message);
  }, []);

  const handleCreated = useCallback(
    async (message) => {
      reportNotice(message);
      await load();
    },
    [load, reportNotice]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-ink-900">Admin console</h1>
        <p className="mt-2 text-sm text-ink-500">
          Accounts are provisioned here. Public signup is closed, so every login is created by an
          administrator.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}
      {notice && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {notice}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {METRICS.map(({ key, label, icon, tone }) => (
          <StatCard
            key={key}
            label={label}
            value={metrics ? metrics[key] ?? 0 : '—'}
            icon={icon}
            tone={tone}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CreateAccountForm onCreated={handleCreated} onError={reportError} />
        <ChangePasswordCard onSaved={reportNotice} onError={reportError} />
      </div>

      <Card>
        <UsersTable
          users={users}
          loading={loading}
          onChanged={load}
          onNotice={reportNotice}
          onError={reportError}
        />
      </Card>
    </div>
  );
}

export default AdminConsole;
