'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Download, RefreshCw, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button.jsx';

const SCENES = [
  { id: 'acrylic_crystal', label: 'Clear Acrylic Stand', desc: 'Glossy 6mm beveled desk block' },
  { id: 'walnut_plinth', label: 'Walnut Base Stand', desc: 'Acrylic plate seated in solid walnut' },
  { id: 'pvc_desk', label: 'PVC / Metal Tap Card', desc: 'Angled counter card showcase' },
  { id: 'dual_kit', label: 'Stand + Tap Card Kit', desc: 'Complete retail counter bundle' },
];

const BACKDROPS = [
  { id: 'marble', label: 'Studio Marble', top: '#F8FAFC', bottom: '#E2E8F0', desk: '#CBD5E1' },
  { id: 'sand', label: 'Warm Sand', top: '#FDF8F2', bottom: '#EFE4D6', desk: '#DFD0BC' },
  { id: 'slate', label: 'Slate Studio', top: '#1E293B', bottom: '#0F172A', desk: '#090D16', dark: true },
  { id: 'emerald', label: 'Botanical Stone', top: '#ECFDF5', bottom: '#D1FAE5', desk: '#A7F3D0' },
];

/**
 * Project a source image onto a horizontal-perspective quad using vertical strip sampling.
 */
function drawPerspectiveCard(ctx, img, { x, y, w, h, tiltDeg = -14, edgeThickness = 10, glossy = true, isDarkEdge = false }) {
  const rad = (tiltDeg * Math.PI) / 180;
  const dir = tiltDeg >= 0 ? 1 : -1;
  const skewY = Math.sin(rad) * (w * 0.14);
  const foreshorten = Math.max(0.66, Math.cos(rad * 0.85));
  const targetW = w * foreshorten;
  const scaleLeft = dir < 0 ? 1.04 : 0.9;
  const scaleRight = dir < 0 ? 0.9 : 1.04;

  // Ambient soft desk shadow
  ctx.save();
  ctx.filter = 'blur(26px)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + targetW * 0.5, y + h + 16, targetW * 0.52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Acrylic / Metal thickness side edge
  if (edgeThickness > 0) {
    ctx.save();
    const edgeOffset = dir < 0 ? -edgeThickness : targetW;
    const edgeX = x + (dir < 0 ? 0 : targetW);
    const edgeH = dir < 0 ? h * scaleLeft : h * scaleRight;
    const edgeTop = y + (h - edgeH) / 2 + (dir < 0 ? 0 : skewY);

    const edgeGrad = ctx.createLinearGradient(edgeX, edgeTop, edgeX + (dir < 0 ? -edgeThickness : edgeThickness), edgeTop);
    if (isDarkEdge) {
      edgeGrad.addColorStop(0, '#334155');
      edgeGrad.addColorStop(1, '#0F172A');
    } else {
      edgeGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
      edgeGrad.addColorStop(0.5, 'rgba(186,230,253,0.75)');
      edgeGrad.addColorStop(1, 'rgba(148,163,184,0.8)');
    }

    ctx.fillStyle = edgeGrad;
    ctx.beginPath();
    ctx.moveTo(edgeX, edgeTop);
    ctx.lineTo(x + (dir < 0 ? edgeOffset : edgeX + edgeThickness), edgeTop + 4);
    ctx.lineTo(x + (dir < 0 ? edgeOffset : edgeX + edgeThickness), edgeTop + edgeH + 4);
    ctx.lineTo(edgeX, edgeTop + edgeH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Front face strip-by-strip perspective draw
  const strips = Math.max(120, Math.round(targetW));
  for (let i = 0; i < strips; i++) {
    const t = i / strips;
    const nextT = (i + 1.4) / strips;
    const sx = t * img.width;
    const sw = Math.max(1, (nextT - t) * img.width);

    const colScale = scaleLeft + (scaleRight - scaleLeft) * t;
    const colH = h * colScale;
    const colY = y + (h - colH) / 2 + skewY * t;
    const dx = x + t * targetW;
    const dw = Math.max(1.2, (nextT - t) * targetW);

    ctx.drawImage(img, sx, 0, sw, img.height, dx, colY, dw, colH);
  }

  // Crisp outer acrylic border + diagonal studio reflection sheen
  ctx.save();
  const topLeftY = y + (h - h * scaleLeft) / 2;
  const topRightY = y + (h - h * scaleRight) / 2 + skewY;
  const botRightY = topRightY + h * scaleRight;
  const botLeftY = topLeftY + h * scaleLeft;

  ctx.beginPath();
  ctx.moveTo(x, topLeftY);
  ctx.lineTo(x + targetW, topRightY);
  ctx.lineTo(x + targetW, botRightY);
  ctx.lineTo(x, botLeftY);
  ctx.closePath();
  ctx.clip();

  if (glossy) {
    const glossGrad = ctx.createLinearGradient(x, topLeftY, x + targetW * 0.85, botRightY * 0.75);
    glossGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
    glossGrad.addColorStop(0.28, 'rgba(255,255,255,0.06)');
    glossGrad.addColorStop(0.45, 'rgba(255,255,255,0)');
    glossGrad.addColorStop(0.68, 'rgba(255,255,255,0.14)');
    glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glossGrad;
    ctx.fillRect(x, Math.min(topLeftY, topRightY) - 10, targetW + 10, Math.max(botLeftY, botRightY) + 20);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  return { x, targetW, topLeftY, topRightY, botLeftY, botRightY };
}

function drawPlinth(ctx, { x, y, w, h, material = 'acrylic' }) {
  ctx.save();
  // Base floor shadow
  ctx.save();
  ctx.filter = 'blur(14px)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(x + 8, y + h - 4, w - 16, 16);
  ctx.restore();

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (material === 'walnut') {
    grad.addColorStop(0, '#78350F');
    grad.addColorStop(0.25, '#5C280B');
    grad.addColorStop(1, '#3B1805');
  } else {
    grad.addColorStop(0, '#F1F5F9');
    grad.addColorStop(0.25, '#CBD5E1');
    grad.addColorStop(1, '#94A3B8');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();

  // Top highlight bevel
  ctx.fillStyle = material === 'walnut' ? 'rgba(255,235,205,0.18)' : 'rgba(255,255,255,0.75)';
  ctx.fillRect(x + 2, y + 1, w - 4, 4);
  ctx.restore();
}

export function Mockup3DPreviewModal({ open, onClose, captureArtwork, businessName = 'Business', isPvc = false }) {
  const canvasRef = useRef(null);
  const [scene, setScene] = useState(isPvc ? 'pvc_desk' : 'acrylic_crystal');
  const [backdrop, setBackdrop] = useState('marble');
  const [tiltDeg, setTiltDeg] = useState(-14);
  const [artworkUrl, setArtworkUrl] = useState('');
  const [capturing, setCapturing] = useState(false);

  const loadSnapshot = useCallback(async () => {
    if (!open || !captureArtwork) return;
    setCapturing(true);
    try {
      const dataUrl = await captureArtwork();
      setArtworkUrl(dataUrl || '');
    } finally {
      setCapturing(false);
    }
  }, [open, captureArtwork]);

  useEffect(() => {
    if (open) {
      setScene(isPvc ? 'pvc_desk' : 'acrylic_crystal');
      loadSnapshot();
    }
  }, [open, isPvc, loadSnapshot]);

  useEffect(() => {
    if (!open || !artworkUrl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const bg = BACKDROPS.find((b) => b.id === backdrop) || BACKDROPS[0];

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, W, H);

      // Studio Wall & Desk Surface
      const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      wallGrad.addColorStop(0, bg.top);
      wallGrad.addColorStop(1, bg.bottom);
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, H * 0.72);

      const deskGrad = ctx.createLinearGradient(0, H * 0.72, 0, H);
      deskGrad.addColorStop(0, bg.desk);
      deskGrad.addColorStop(1, bg.bottom);
      ctx.fillStyle = deskGrad;
      ctx.fillRect(0, H * 0.72, W, H * 0.28);

      // Horizon line
      ctx.fillStyle = bg.dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      ctx.fillRect(0, H * 0.72, W, 2);

      // Ambient spotlight radial glow behind stand
      const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, 520);
      glow.addColorStop(0, bg.dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(255, 255, 255, 0.75)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      const ratio = img.width / img.height;
      const drawStand = (cx, standH, angle) => {
        const standW = standH * ratio;
        const x = cx - standW * 0.48;
        const y = H * 0.14;
        const geo = drawPerspectiveCard(ctx, img, {
          x,
          y,
          w: standW,
          h: standH,
          tiltDeg: angle,
          edgeThickness: 12,
          glossy: true,
        });
        drawPlinth(ctx, {
          x: geo.x - 16,
          y: Math.max(geo.botLeftY, geo.botRightY) - 8,
          w: geo.targetW + 32,
          h: 34,
          material: scene === 'walnut_plinth' ? 'walnut' : 'acrylic',
        });
      };

      if (scene === 'pvc_desk') {
        const cardW = 680;
        const cardH = Math.min(460, cardW / ratio);
        drawPerspectiveCard(ctx, img, {
          x: (W - cardW * 0.9) / 2,
          y: (H - cardH) / 2 - 10,
          w: cardW,
          h: cardH,
          tiltDeg,
          edgeThickness: 7,
          glossy: true,
          isDarkEdge: true,
        });
      } else if (scene === 'dual_kit') {
        drawStand(W * 0.37, 680, tiltDeg);
        // Smaller companion tap card angled on right side
        drawPerspectiveCard(ctx, img, {
          x: W * 0.56,
          y: H * 0.52,
          w: 360,
          h: Math.min(310, 360 / ratio),
          tiltDeg: -tiltDeg * 0.7,
          edgeThickness: 6,
          glossy: true,
          isDarkEdge: true,
        });
      } else {
        drawStand(W * 0.5, 760, tiltDeg);
      }

      // Crisp subtle brand badge top-left
      ctx.save();
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillStyle = bg.dark ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.5)';
      ctx.fillText(`${businessName} · 3D Client Proof`, 48, H - 36);
      ctx.restore();
    };
    img.src = artworkUrl;
  }, [open, artworkUrl, scene, backdrop, tiltDeg, businessName]);

  function downloadMockup() {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-3d-mockup.png`;
    link.href = canvasRef.current.toDataURL('image/png', 1.0);
    link.click();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <Box className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-ink-900">3D Acrylic Standee & Tap Card Client Mockup</h3>
              <p className="text-[11px] text-ink-500">Render a realistic 3D product proof to share with your client on WhatsApp or email</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[260px_1fr]">
          <div className="space-y-4 text-xs">
            <div>
              <p className="mb-1.5 font-semibold text-ink-700">Mockup Scene</p>
              <div className="space-y-1.5">
                {SCENES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScene(s.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      scene === s.id ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-200' : 'border-ink-200 bg-white hover:border-ink-300'
                    }`}
                  >
                    <p className="font-bold text-ink-900">{s.label}</p>
                    <p className="mt-0.5 text-[10px] text-ink-500">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 font-semibold text-ink-700">Surface Backdrop</p>
              <div className="grid grid-cols-2 gap-1.5">
                {BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBackdrop(b.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                      backdrop === b.id ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-ink-200 text-ink-700'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: b.bottom }} />
                    <span className="truncate">{b.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between font-semibold text-ink-700">
                <span>3D Angle Tilt</span>
                <span className="font-mono">{tiltDeg}°</span>
              </div>
              <input
                type="range"
                min={-24}
                max={24}
                value={tiltDeg}
                onChange={(e) => setTiltDeg(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>

            <Button type="button" variant="secondary" size="sm" onClick={loadSnapshot} loading={capturing} className="w-full justify-center">
              <RefreshCw className="h-3.5 w-3.5" /> Re-capture Artwork
            </Button>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-ink-200 bg-ink-100 p-3">
            {capturing || !artworkUrl ? (
              <div className="flex flex-col items-center gap-2 py-24 text-xs text-ink-500">
                <Sparkles className="h-6 w-6 animate-pulse text-brand-600" />
                <span>Rendering high-res 3D studio proof...</span>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                width={1400}
                height={1020}
                className="max-h-[470px] w-full rounded-xl object-contain shadow-sm"
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink-100 bg-ink-50 px-5 py-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="brand" onClick={downloadMockup} disabled={!artworkUrl || capturing}>
            <Download className="h-4 w-4" /> Download 3D Mockup PNG
          </Button>
        </div>
      </div>
    </div>
  );
}
