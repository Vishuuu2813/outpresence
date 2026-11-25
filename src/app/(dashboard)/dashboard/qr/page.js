'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, ExternalLink, QrCode } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';

export default function DashboardQrPage() {
  const { activeBusiness } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (!activeBusiness?.slug) return undefined;
    let cancelled = false;
    api
      .get(`/api/qr/${activeBusiness.slug}`, { fresh: true })
      .then((d) => {
        if (!cancelled) setQrData(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?.slug]);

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
    return <p className="text-sm text-ink-500">Select a business first.</p>;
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
        </div>
      </div>
    </div>
  );
}
