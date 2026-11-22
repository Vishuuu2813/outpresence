'use client';

import { useCallback, useEffect, useState } from 'react';
import { Grid, Printer, Scissors, X } from 'lucide-react';
import { Button } from '@/components/ui/Button.jsx';

const A4_LAYOUTS = [
  {
    id: 'pvc_8',
    label: '8 × CR80 PVC Cards (2 × 4 Grid)',
    orientation: 'portrait',
    pageW: 210,
    pageH: 297,
    cols: 2,
    rows: 4,
    cardW: 85.6,
    cardH: 53.98,
    gapX: 10,
    gapY: 12,
  },
  {
    id: 'pvc_10',
    label: '10 × CR80 PVC Cards (2 × 5 Grid)',
    orientation: 'portrait',
    pageW: 210,
    pageH: 297,
    cols: 2,
    rows: 5,
    cardW: 85.6,
    cardH: 53.98,
    gapX: 10,
    gapY: 4,
  },
  {
    id: 'stand_2up',
    label: '2 × 4×6 Acrylic Stands (A4 Landscape)',
    orientation: 'landscape',
    pageW: 297,
    pageH: 210,
    cols: 2,
    rows: 1,
    cardW: 101.6,
    cardH: 152.4,
    gapX: 16,
    gapY: 0,
  },
  {
    id: 'stand_4up_a6',
    label: '4 × A6 Counter Stands (2 × 2 Grid)',
    orientation: 'portrait',
    pageW: 210,
    pageH: 297,
    cols: 2,
    rows: 2,
    cardW: 92,
    cardH: 132,
    gapX: 8,
    gapY: 10,
  },
];

export function BulkPrintSheetModal({ open, onClose, captureArtwork, businessName = 'OutPresence', isPvc = false }) {
  const [layoutId, setLayoutId] = useState(isPvc ? 'pvc_8' : 'stand_2up');
  const [showCutMarks, setShowCutMarks] = useState(true);
  const [showBleed, setShowBleed] = useState(true);
  const [artworkUrl, setArtworkUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const loadArt = useCallback(async () => {
    if (!open || !captureArtwork) return;
    setBusy(true);
    try {
      const img = await captureArtwork();
      setArtworkUrl(img || '');
    } finally {
      setBusy(false);
    }
  }, [open, captureArtwork]);

  useEffect(() => {
    if (open) {
      setLayoutId(isPvc ? 'pvc_8' : 'stand_2up');
      loadArt();
    }
  }, [open, isPvc, loadArt]);

  const layout = A4_LAYOUTS.find((l) => l.id === layoutId) || A4_LAYOUTS[0];
  const totalSlots = layout.cols * layout.rows;
  const gridW = layout.cols * layout.cardW + (layout.cols - 1) * layout.gapX;
  const gridH = layout.rows * layout.cardH + (layout.rows - 1) * layout.gapY;
  const offsetX = Math.max(4, (layout.pageW - gridW) / 2);
  const offsetY = Math.max(8, (layout.pageH - gridH) / 2);

  function printA4Pdf() {
    if (!artworkUrl) return;
    const existing = document.getElementById('bulk-a4-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'bulk-a4-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const bleedMm = showBleed ? 2.5 : 0;
    const cellsHtml = Array.from({ length: totalSlots })
      .map(() => {
        const cropHtml = showCutMarks
          ? `
            <span class="cm cm-tl-h"></span><span class="cm cm-tl-v"></span>
            <span class="cm cm-tr-h"></span><span class="cm cm-tr-v"></span>
            <span class="cm cm-bl-h"></span><span class="cm cm-bl-v"></span>
            <span class="cm cm-br-h"></span><span class="cm cm-br-v"></span>
          `
          : '';
        return `
          <div class="slot">
            ${cropHtml}
            ${showBleed ? '<div class="bleed-ring"></div>' : ''}
            <img src="${artworkUrl}" alt="" />
          </div>
        `;
      })
      .join('');

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${businessName} - A4 Bulk Print Sheet</title>
  <style>
    @page { size: A4 ${layout.orientation}; margin: 0mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; width: ${layout.pageW}mm; height: ${layout.pageH}mm; background: #fff; font-family: Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .sheet { position: relative; width: ${layout.pageW}mm; height: ${layout.pageH}mm; padding-top: ${offsetY}mm; padding-left: ${offsetX}mm; }
    .grid { display: grid; grid-template-columns: repeat(${layout.cols}, ${layout.cardW}mm); column-gap: ${layout.gapX}mm; row-gap: ${layout.gapY}mm; }
    .slot { position: relative; width: ${layout.cardW}mm; height: ${layout.cardH}mm; }
    .slot img { width: 100%; height: 100%; object-fit: fill; display: block; border-radius: 1.5mm; }
    .bleed-ring { position: absolute; inset: -${bleedMm}mm; border: 0.25mm dashed #E11D48; pointer-events: none; opacity: 0.65; }
    .cm { position: absolute; background: #0F172A; pointer-events: none; }
    .cm-tl-h { left: -4.5mm; top: 0; width: 3.5mm; height: 0.25mm; }
    .cm-tl-v { left: 0; top: -4.5mm; width: 0.25mm; height: 3.5mm; }
    .cm-tr-h { right: -4.5mm; top: 0; width: 3.5mm; height: 0.25mm; }
    .cm-tr-v { right: 0; top: -4.5mm; width: 0.25mm; height: 3.5mm; }
    .cm-bl-h { left: -4.5mm; bottom: 0; width: 3.5mm; height: 0.25mm; }
    .cm-bl-v { left: 0; bottom: -4.5mm; width: 0.25mm; height: 3.5mm; }
    .cm-br-h { right: -4.5mm; bottom: 0; width: 3.5mm; height: 0.25mm; }
    .cm-br-v { right: 0; bottom: -4.5mm; width: 0.25mm; height: 3.5mm; }
    .sheet-meta { position: absolute; bottom: 3.5mm; left: 0; right: 0; text-align: center; font-size: 7pt; color: #64748B; letter-spacing: 0.4px; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="grid">${cellsHtml}</div>
    <div class="sheet-meta">${businessName} &bull; ${layout.label} &bull; Cut Marks &amp; ${showBleed ? '2.5mm Bleed' : 'Exact Trim'} &bull; Save as PDF at 100% Scale</div>
  </div>
</body>
</html>`);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 300);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-900 text-white">
              <Grid className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-ink-900">Bulk A4 Print Sheet PDF Generator</h3>
              <p className="text-[11px] text-ink-500">Commercial press grid with corner cut-marks and bleed guides — choose &ldquo;Save as PDF&rdquo; at 100% scale</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[270px_1fr]">
          <div className="space-y-4 text-xs">
            <div>
              <p className="mb-1.5 font-semibold text-ink-700">A4 Grid Preset</p>
              <div className="space-y-1.5">
                {A4_LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayoutId(l.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      layoutId === l.id ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-200' : 'border-ink-200 bg-white hover:border-ink-300'
                    }`}
                  >
                    <p className="font-bold text-ink-900">{l.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-500">
                      Each: {l.cardW}×{l.cardH}mm · {l.orientation}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-ink-100 bg-ink-50 p-3">
              <label className="flex items-center gap-2 font-semibold text-ink-800">
                <input type="checkbox" checked={showCutMarks} onChange={(e) => setShowCutMarks(e.target.checked)} className="h-3.5 w-3.5 rounded text-brand-600" />
                <Scissors className="h-3.5 w-3.5 text-ink-500" /> Include Corner Cut-Marks
              </label>
              <label className="flex items-center gap-2 font-semibold text-ink-800">
                <input type="checkbox" checked={showBleed} onChange={(e) => setShowBleed(e.target.checked)} className="h-3.5 w-3.5 rounded text-brand-600" />
                Include 2.5mm Dashed Bleed Line
              </label>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-ink-200 bg-ink-100 p-4">
            <div
              className="relative flex flex-col items-center justify-center rounded bg-white p-4 shadow-md"
              style={{
                aspectRatio: `${layout.pageW} / ${layout.pageH}`,
                width: layout.orientation === 'landscape' ? '100%' : '290px',
                maxWidth: '420px',
              }}
            >
              {busy || !artworkUrl ? (
                <p className="text-xs text-ink-400">Preparing A4 sheet preview...</p>
              ) : (
                <div
                  className="grid w-full flex-1 place-items-center"
                  style={{
                    gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
                    gap: '8px',
                  }}
                >
                  {Array.from({ length: totalSlots }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`relative overflow-hidden rounded-xs bg-white ${showCutMarks ? 'ring-1 ring-ink-900/40' : ''} ${
                        showBleed ? 'outline-1 outline-dashed outline-rose-400' : ''
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={artworkUrl} alt="" className="h-full w-full object-contain" />
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-2 text-[9px] font-medium text-ink-400">
                A4 ({layout.pageW}×{layout.pageH}mm) · {totalSlots} copies ready
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink-100 bg-ink-50 px-5 py-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" onClick={printA4Pdf} disabled={!artworkUrl || busy}>
            <Printer className="h-4 w-4" /> Export / Print A4 Sheet PDF ({totalSlots} Cards)
          </Button>
        </div>
      </div>
    </div>
  );
}
