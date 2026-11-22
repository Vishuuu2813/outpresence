'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, ExternalLink, QrCode } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { NfcWebWriterCard } from '@/components/qr/NfcWebWriterCard.jsx';

const MODES = [
  { id: 'smart_review', label: 'Smart Mini-Site + AI', desc: 'Opens your mini-site & 1-click AI Google review helper' },
  { id: 'direct_google', label: 'Direct Google Review', desc: 'Redirects scan directly to Google Maps review form' },
  { id: 'whatsapp', label: 'WhatsApp Direct', desc: 'Opens WhatsApp business conversation immediately' },
  { id: 'custom', label: 'Custom Destination URL', desc: 'Forwards scan to any custom landing page or menu' },
];

export default function DashboardQrPage() {
  const { activeBusiness, refresh } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [mode, setMode] = useState('smart_review');
  const [customUrl, setCustomUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (!activeBusiness?.slug) return undefined;
    let cancelled = false;
    api
      .get(`/api/qr/${activeBusiness.slug}`, { fresh: true })
      .then((d) => {
        if (cancelled) return;
        setQrData(d);
        setMode(d?.qrRedirectMode || activeBusiness.qrRedirectMode || 'smart_review');
        setCustomUrl(d?.customRedirectUrl || activeBusiness.customRedirectUrl || '');
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?.slug, activeBusiness?.qrRedirectMode, activeBusiness?.customRedirectUrl]);

  async function saveRouting() {
    if (!activeBusiness?._id) return;
    setSaving(true);
    setNotice('');
    try {
      await api.put(`/api/businesses/${activeBusiness._id}`, {
        qrRedirectMode: mode,
        customRedirectUrl: customUrl.trim(),
      });
      await refresh();
      setNotice('Dynamic QR routing destination saved!');
    } finally {
      setSaving(false);
    }
  }

  function downloadPng() {
    if (!qrData?.pngDataUrl) return;
    const link = document.createElement('a');
    link.href = qrData.pngDataUrl;
    link.download = `${activeBusiness.slug}-qr.png`;
    link.click();
  }

  function downloadSvg() {
    if (!qrData?.svg) return;
    const blob = new Blob([qrData.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeBusiness.slug}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Hardware</p>
        <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">QR & NFC Assets</h1>
        <p className="mt-1 text-sm text-ink-500">
          Permanent Code: <code className="font-mono font-bold text-ink-900">{qrData?.qrPermanentId || activeBusiness.qrPermanentId || activeBusiness.slug}</code>
        </p>
      </header>

      {notice && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{notice}</p>}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="op-card flex flex-col items-center text-center">
          <div className="aspect-square w-48 overflow-hidden rounded-2xl border border-ink-100 bg-white p-3">
            {qrData?.pngDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrData.pngDataUrl} alt="Business QR" className="h-full w-full object-contain" />
            ) : (
              <div className="grid h-full w-full place-items-center text-ink-300">
                <QrCode className="h-10 w-10" />
              </div>
            )}
          </div>
          <div className="mt-4 grid w-full grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={downloadPng} disabled={!qrData?.pngDataUrl}>
              <Download className="h-3.5 w-3.5" /> PNG
            </Button>
            <Button size="sm" variant="secondary" onClick={downloadSvg} disabled={!qrData?.svg}>
              <Download className="h-3.5 w-3.5" /> SVG
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="op-card space-y-3">
            <h2 className="text-sm font-semibold text-ink-900">Permanent Links</h2>
            {[
              { key: 'web', label: 'QR / Web URL', value: qrData?.targetUrl || `/p/${activeBusiness.slug}` },
              { key: 'nfc', label: 'NFC Tag Write URL', value: qrData?.nfcUrl || `/p/${activeBusiness.slug}?src=nfc` },
            ].map((row) => (
              <div key={row.key} className="flex items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{row.label}</p>
                  <p className="truncate font-mono text-ink-800">{row.value}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(row.value).catch(() => {});
                      setCopiedKey(row.key);
                      setTimeout(() => setCopiedKey(''), 1500);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-brand-700"
                  >
                    {copiedKey === row.key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === row.key ? 'Copied' : 'Copy'}
                  </button>
                  <Link href={`/p/${activeBusiness.slug}?preview=1`} target="_blank" className="text-ink-500 hover:text-ink-900">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="op-card space-y-4">
            <h2 className="text-sm font-semibold text-ink-900">Live Scan Destination Routing</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    mode === m.id ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100' : 'border-ink-200 bg-white hover:border-ink-300'
                  }`}
                >
                  <p className="text-xs font-bold text-ink-900">{m.label}</p>
                  <p className="mt-0.5 text-[11px] text-ink-500">{m.desc}</p>
                </button>
              ))}
            </div>
            {mode === 'custom' && (
              <input
                className="op-input"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/menu"
              />
            )}
            <div className="flex justify-end">
              <Button size="sm" onClick={saveRouting} loading={saving}>
                Save Routing Mode
              </Button>
            </div>
          </div>

          <NfcWebWriterCard business={activeBusiness} redirectMode={mode} />
        </div>
      </div>
    </div>
  );
}
