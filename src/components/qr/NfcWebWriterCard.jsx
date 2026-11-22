'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Info, Radio, Smartphone, Wifi, XCircle } from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '@/components/ui/Button.jsx';

export function NfcWebWriterCard({ business, redirectMode = 'smart_review' }) {
  const [supported, setSupported] = useState(false);
  const [secureContext, setSecureContext] = useState(true);
  const [writing, setWriting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [usePermanentCode, setUsePermanentCode] = useState(false);
  const [handoffQr, setHandoffQr] = useState('');
  const abortRef = useRef(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pathKey = usePermanentCode && business?.qrPermanentId ? business.qrPermanentId : business?.slug;
  const nfcTargetUrl = pathKey ? `${origin}/r/${pathKey}?src=nfc` : '';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setSecureContext(Boolean(window.isSecureContext));
    setSupported('NDEFReader' in window);

    QRCode.toDataURL(window.location.href, { width: 160, margin: 1 })
      .then(setHandoffQr)
      .catch(() => {});
  }, []);

  async function startNfcWrite() {
    if (!supported || !nfcTargetUrl) return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setWriting(true);
    setStatus({
      type: 'info',
      message: 'Tap & hold a blank or unlocked NFC card/sticker against the back of your Android phone...',
    });

    try {
      const ndef = new window.NDEFReader();
      await ndef.write(
        {
          records: [{ recordType: 'url', data: nfcTargetUrl }],
        },
        { signal: controller.signal, overwrite: true }
      );
      setStatus({
        type: 'success',
        message: `Success! Written "${nfcTargetUrl}" onto your NFC chip. Both iPhone & Android can now tap it.`,
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        setStatus({ type: 'info', message: 'NFC write cancelled.' });
      } else {
        setStatus({
          type: 'error',
          message: err?.message || 'Could not write NFC tag. Keep the tag steady near the NFC antenna and ensure it is not write-locked.',
        });
      }
    } finally {
      setWriting(false);
    }
  }

  function cancelWrite() {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setWriting(false);
  }

  if (!business) return null;

  return (
    <div className="op-card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
            <Wifi className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink-900">NFC Tag Direct Web-Writer (Tap to Program)</h2>
            <p className="mt-0.5 text-xs text-ink-500">
              Write your permanent dynamic <code className="font-mono">/r/{pathKey}</code> link directly onto blank NTAG213/215/216 cards from Android Chrome.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            supported
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-amber-50 text-amber-800 ring-amber-200'
          }`}
        >
          <Radio className="h-3 w-3" />
          {supported ? 'Web NFC Ready' : 'Open in Android Chrome'}
        </span>
      </div>

      <div className="rounded-xl border border-ink-100 bg-ink-50 p-3.5 text-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-ink-700">Link written onto NFC chip:</span>
          {business.qrPermanentId && (
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600">
              <input
                type="checkbox"
                checked={usePermanentCode}
                onChange={(e) => setUsePermanentCode(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-brand-600"
              />
              Use permanent QR ID ({business.qrPermanentId})
            </label>
          )}
        </div>
        <p className="break-all rounded-lg border border-ink-200 bg-white px-3 py-2 font-mono text-[11px] font-semibold text-ink-900">
          {nfcTargetUrl}
        </p>
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
          <span>
            <strong>Change destination anytime without tapping again:</strong> Once this link is written, switching{' '}
            <em>Live Scan Destination Routing</em> ({redirectMode}) in your dashboard updates where existing NFC cards open automatically.
          </span>
        </p>
      </div>

      {status.message && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            status.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : status.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-brand-200 bg-brand-50 text-brand-800'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : status.type === 'error' ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Radio className="mt-0.5 h-4 w-4 shrink-0 animate-pulse" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      {supported && secureContext ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="brand" onClick={startNfcWrite} loading={writing}>
            <Wifi className="h-4 w-4" /> {writing ? 'Waiting for NFC Card Tap...' : 'Tap & Write to Blank NFC Tag'}
          </Button>
          {writing && (
            <Button type="button" variant="secondary" onClick={cancelWrite}>
              Cancel
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-ink-200 bg-white p-3.5 sm:flex-row">
          {handoffQr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={handoffQr} alt="Open on Android Chrome" className="h-20 w-20 shrink-0 rounded-lg border border-ink-100 p-1" />
          )}
          <div className="text-xs text-ink-600 space-y-1">
            <p className="flex items-center gap-1.5 font-semibold text-ink-900">
              <Smartphone className="h-3.5 w-3.5 text-brand-600" /> Program NFC tags from your Android phone
            </p>
            <p className="text-[11px] leading-relaxed">
              Desktop browsers &amp; iOS Safari restrict Web NFC writing. Scan this QR on an <strong>Android Chrome</strong> phone (over HTTPS or localhost) to write NFC stickers/cards directly from this dashboard. Once written, both <strong>iPhone &amp; Android</strong> read the card on tap.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
