'use client';

import { useEffect, useState } from 'react';
import { Download, ExternalLink, QrCode, Trash2 } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  CopyButton,
  Field,
  Modal,
  Select,
  Spinner,
  StatusPill,
  formatDateTime,
  inputClass,
} from '@/components/admin/AdminUI.jsx';
import { CARD_TYPES } from './QrDialogs.jsx';

function downloadAssetPng(asset) {
  if (!asset?.pngDataUrl) return;
  const link = document.createElement('a');
  link.href = asset.pngDataUrl;
  link.download = `${asset.code || 'qr-code'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function downloadAssetSvg(asset) {
  if (!asset?.svg) return;
  const blob = new Blob([asset.svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${asset.code || 'qr-code'}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function QrAssetModal({ open, assetId, businesses, groups, onClose, onDone, onRequestDelete }) {
  const [asset, setAsset] = useState(null);
  const [form, setForm] = useState({ businessId: '', cardType: 'nfc_card', groupName: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !assetId) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    setAsset(null);

    api
      .raw(`/api/admin/bulk-qr/${assetId}`)
      .then((payload) => {
        if (cancelled) return;
        const data = payload?.data || null;
        setAsset(data);
        setForm({
          businessId: data?.businessId?._id || '',
          cardType: data?.cardType || 'nfc_card',
          groupName: data?.groupName || data?.batchName || '',
          notes: data?.notes || '',
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load this asset.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, assetId]);

  async function save() {
    setBusy('save');
    setError('');
    try {
      const payload = await api.put(`/api/admin/bulk-qr/${assetId}`, {
        businessId: form.businessId || null,
        cardType: form.cardType,
        groupName: form.groupName.trim() || undefined,
        notes: form.notes,
      });
      onDone?.(payload?.message || 'Asset updated.');
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to update this asset.');
    } finally {
      setBusy('');
    }
  }

  async function setStatus(status) {
    setBusy(status);
    setError('');
    try {
      await api.put(`/api/admin/bulk-qr/${assetId}`, { status });
      onDone?.(status === 'retired' ? 'Asset retired.' : 'Asset restored to the pool.');
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to change the status.');
    } finally {
      setBusy('');
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="QR / NFC asset"
      description="Preview the print artwork, then bind it to a business or move it between groups."
      footer={
        <>
          <Button
            variant="ghost"
            className="mr-auto text-rose-600 hover:bg-rose-50"
            onClick={() => onRequestDelete?.(asset)}
            disabled={!asset}
          >
            <Trash2 className="h-4 w-4" /> Delete asset
          </Button>
          {asset && asset.status !== 'retired' ? (
            <Button variant="secondary" onClick={() => setStatus('retired')} loading={busy === 'retired'}>
              Retire
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setStatus('unassigned')} loading={busy === 'unassigned'} disabled={!asset}>
              Restore
            </Button>
          )}
          <Button variant="brand" onClick={save} loading={busy === 'save'} disabled={!asset}>
            Save changes
          </Button>
        </>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-500">
          <Spinner className="h-5 w-5 text-brand-600" /> Rendering artwork...
        </div>
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : asset ? (
        <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-ink-100 bg-ink-50 p-2">
              {asset.pngDataUrl ? (
                <img src={asset.pngDataUrl} alt={`QR code ${asset.code}`} className="h-auto w-full rounded-lg bg-white" />
              ) : (
                <div className="grid aspect-square place-items-center text-ink-300">
                  <QrCode className="h-10 w-10" />
                </div>
              )}
            </div>
            {(asset.pngDataUrl || asset.svg) && (
              <div className="grid grid-cols-2 gap-1.5">
                {asset.pngDataUrl && (
                  <Button size="sm" variant="secondary" onClick={() => downloadAssetPng(asset)}>
                    <Download className="h-3.5 w-3.5" /> PNG
                  </Button>
                )}
                {asset.svg && (
                  <Button size="sm" variant="secondary" onClick={() => downloadAssetSvg(asset)}>
                    <Download className="h-3.5 w-3.5" /> SVG
                  </Button>
                )}
              </div>
            )}
            <div className="rounded-xl border border-ink-100 bg-white p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Code</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-[13px] font-medium text-ink-900">{asset.code}</code>
                <CopyButton value={asset.code} />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-ink-500">
                <span>Scans</span>
                <span className="font-semibold text-ink-800">{asset.scanCount || 0}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-ink-500">
                <span>Created</span>
                <span className="font-medium text-ink-700">{formatDateTime(asset.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={asset.status} />
              {asset.businessId?.name && (
                <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-600 ring-1 ring-ink-100">
                  {asset.businessId.name}
                </span>
              )}
              <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-600 ring-1 ring-ink-100">
                {asset.groupName || 'General group'}
              </span>
            </div>

            <div className="grid gap-2">
              {[
                { label: 'Public URL', value: asset.targetUrl },
                { label: 'NFC URL', value: asset.nfcUrl, hint: 'Write this to the NFC chip' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/60 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">{row.label}</p>
                    <p className="truncate font-mono text-[11px] text-ink-700">{row.value}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <CopyButton value={row.value} />
                    <a
                      href={row.value}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white hover:text-brand-700"
                      title="Open"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3">
              <Field label="Assigned business">
                <Select
                  value={form.businessId}
                  onChange={(event) => setForm((prev) => ({ ...prev, businessId: event.target.value }))}
                  options={[
                    { value: '', label: 'Unassigned (pool)' },
                    ...businesses.map((business) => ({ value: business._id, label: business.name })),
                  ]}
                  className="w-full"
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Hardware type">
                  <Select
                    value={form.cardType}
                    onChange={(event) => setForm((prev) => ({ ...prev, cardType: event.target.value }))}
                    options={CARD_TYPES}
                    className="w-full"
                  />
                </Field>
                <Field label="Group">
                  <input
                    className={inputClass}
                    value={form.groupName}
                    onChange={(event) => setForm((prev) => ({ ...prev, groupName: event.target.value }))}
                    placeholder="Group name"
                    list="asset-group-suggestions"
                  />
                  <datalist id="asset-group-suggestions">
                    {groups.map((group) => (
                      <option key={group.name} value={group.name} />
                    ))}
                  </datalist>
                </Field>
              </div>

              <Field label="Internal notes">
                <input
                  className={inputClass}
                  value={form.notes}
                  onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                  placeholder="Where this asset lives"
                />
              </Field>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
