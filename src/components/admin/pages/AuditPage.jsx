'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, RefreshCw, ScrollText, ShieldCheck, UserCheck } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  PanelHeader,
  SearchInput,
  Spinner,
  StatTile,
  formatDateTime,
  relativeTime,
} from '@/components/admin/AdminUI.jsx';

const PAGE_SIZE = 30;

function toneForAction(action = '') {
  if (/DELETE|REMOVED|SUSPEND|FAIL/.test(action)) return 'bg-rose-50 text-rose-700 ring-rose-200';
  if (/GENERATE|CREATE|ADDED|ASSIGN/.test(action)) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (/UPDATE|CHANGE|RENAME|STATUS/.test(action)) return 'bg-brand-50 text-brand-700 ring-brand-200';
  return 'bg-ink-50 text-ink-600 ring-ink-200';
}

function humanize(action = '') {
  return action.replace(/_/g, ' ').toLowerCase();
}

export function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: PAGE_SIZE });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const payload = await api.raw(`/api/admin/audit-logs?page=${page}&limit=${PAGE_SIZE}`);
        setLogs(Array.isArray(payload?.data) ? payload.data : []);
        setPagination(payload?.pagination || { page, pages: 1, total: 0, limit: PAGE_SIZE });
      } catch (err) {
        setError(err.message || 'Unable to load the audit log.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page]
  );

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return logs;

    return logs.filter((log) =>
      [log.action, log.userId?.name, log.userId?.email, log.resourceType, log.businessId?.name, log.ipAddress]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [logs, search]);

  const uniqueActors = new Set(logs.map((log) => String(log.userId?._id || log.userId || 'system'))).size;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance"
        title="Audit log"
        description="Every privileged action: account provisioning, QR generation, assignments and deletions. Newest first."
        actions={
          <Button variant="secondary" onClick={() => load({ silent: true })} disabled={refreshing}>
            {refreshing ? <Spinner /> : <RefreshCw className="h-4 w-4" />} Refresh
          </Button>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile label="Recorded actions" value={pagination.total} icon={ScrollText} tone="brand" hint="All time" />
        <StatTile label="Actors on this page" value={uniqueActors} icon={UserCheck} tone="violet" />
        <StatTile
          label="Latest action"
          value={logs[0] ? relativeTime(logs[0].createdAt) : '-'}
          icon={Activity}
          tone="emerald"
          hint={logs[0] ? humanize(logs[0].action) : 'No activity yet'}
        />
      </div>

      <Panel>
        <PanelHeader
          icon={ShieldCheck}
          title="Activity trail"
          description={`Page ${pagination.page} of ${Math.max(pagination.pages, 1)}`}
          actions={<SearchInput value={search} onChange={setSearch} placeholder="Action, actor, IP" className="w-56" />}
        />

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-500">
            <Spinner className="h-5 w-5 text-brand-600" /> Loading the trail...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="Nothing on this page"
            description="New privileged actions land here the moment they happen."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 bg-ink-50/50 text-[10px] uppercase tracking-[0.12em] text-ink-400">
                    <th className="px-5 py-2.5 font-semibold">Action</th>
                    <th className="px-5 py-2.5 font-semibold">Actor</th>
                    <th className="px-5 py-2.5 font-semibold">Resource</th>
                    <th className="px-5 py-2.5 font-semibold">Details</th>
                    <th className="px-5 py-2.5 font-semibold">IP</th>
                    <th className="px-5 py-2.5 font-semibold">When</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((log) => (
                    <tr key={log._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40">
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${toneForAction(
                            log.action
                          )}`}
                        >
                          {humanize(log.action)}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-xs font-medium text-ink-800">{log.userId?.name || 'System'}</p>
                        <p className="text-[11px] text-ink-400">{log.userId?.email || log.userId?.role || ''}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-xs font-medium text-ink-700">{log.resourceType || '-'}</p>
                        <p className="max-w-[140px] truncate font-mono text-[10px] text-ink-400">
                          {log.resourceId || ''}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="max-w-[280px] truncate text-[11px] text-ink-500" title={JSON.stringify(log.details || {})}>
                          {log.details && Object.keys(log.details).length > 0
                            ? Object.entries(log.details)
                                .slice(0, 3)
                                .map(([key, value]) => `${key}: ${typeof value === 'object' ? JSON.stringify(value) : value}`)
                                .join(' · ')
                            : '-'}
                        </p>
                      </td>
                      <td className="px-5 py-3 font-mono text-[10px] text-ink-400">{log.ipAddress || '-'}</td>
                      <td className="px-5 py-3">
                        <p className="text-xs text-ink-700">{relativeTime(log.createdAt)}</p>
                        <p className="text-[10px] text-ink-400">{formatDateTime(log.createdAt)}</p>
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
    </div>
  );
}
