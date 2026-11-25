'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';
import Swal from 'sweetalert2';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crosshair,
  Download,
  Eraser,
  ExternalLink,
  Grid,
  KeyRound,
  Layers,
  Link2,
  Lock,
  MapPin,
  Move,
  Palette,
  Phone,
  Printer,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Mockup3DPreviewModal } from '@/components/card-studio/Mockup3DPreviewModal.jsx';
import { BulkPrintSheetModal } from '@/components/card-studio/BulkPrintSheetModal.jsx';
import { Alert, PageHeader, Panel, PanelHeader, Spinner, inputClass } from '@/components/admin/AdminUI.jsx';
import { formatImageUrl, removeImageBackground, toBase64DataUrl } from '@/lib/client/imageUtils.js';
import { STAND_PATTERNS, StandPatternRenderer } from '@/components/card-studio/StandPatterns.jsx';

const PRESETS = [
  { id: 'stand_4x6', label: '4×6 Stand (101.6 × 152.4 mm)', width: 101.6, height: 152.4 },
  { id: 'pvc_card', label: 'CR80 PVC Tap Card (85.6 × 53.98 mm)', width: 85.6, height: 53.98 },
  { id: 'custom', label: 'Custom Dimensions (mm)', width: 105, height: 148 },
];

const ACCENT_SWATCHES = ['#1b66f0', '#0F172A', '#D97706', '#047857', '#BE123C', '#4338CA', '#06B6D4', '#78350F'];

const QUICK_STYLES = [
  { label: 'Luxury Gold Marble', suffix: 'Warm white marble & brushed champagne gold architectural framing, 5-star boutique aesthetic.' },
  { label: 'Organic Café Stone', suffix: 'Warm cream matte stone aesthetic, sage botanical leaf motif, warm natural terracotta accent bar.' },
  { label: 'Obsidian Executive', suffix: 'Deep velvet midnight navy background with glowing gold filigree border, pure white centerpiece card.' },
  { label: 'Clinical Dental Crisp', suffix: 'Clean mint-white clinical aesthetic with soft sky blue geometric accents and hygiene verification style.' },
  { label: 'Modern Vibrant Pop', suffix: 'Bold editorial coral and electric cobalt geometric color blocking with ultra-clean white card zones.' },
];

const PATTERN_GROUPS = [
  { id: 'all', label: 'All (20)' },
  { id: 'food', label: 'Food & Hospitality' },
  { id: 'luxury', label: 'Luxury & Real Estate' },
  { id: 'wellness', label: 'Salon, Clinic & Wellness' },
  { id: 'retail', label: 'Retail, Auto & Tech' },
];

function matchPatternGroup(p, groupId) {
  if (groupId === 'all') return true;
  const c = (p.category || '').toLowerCase();
  if (groupId === 'food') return c.includes('restaurant') || c.includes('bakery') || c.includes('hotel') || c.includes('lounge');
  if (groupId === 'luxury') return c.includes('real estate') || c.includes('jewellery') || c.includes('interior') || c.includes('advisory');
  if (groupId === 'wellness') return c.includes('salon') || c.includes('clinic') || c.includes('wellness') || c.includes('eco') || c.includes('pet');
  if (groupId === 'retail') return c.includes('retail') || c.includes('auto') || c.includes('tech') || c.includes('gym') || c.includes('photo') || c.includes('education') || c.includes('smart');
  return true;
}

export function StudioPage() {
  const searchParams = useSearchParams();
  const queryBizId = searchParams.get('businessId') || '';
  const { activeBusiness } = useAuth();

  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [businessData, setBusinessData] = useState(null);
  const [loadingBiz, setLoadingBiz] = useState(false);

  // Canvas & Print Modes (default to Custom AI / Artwork + Logo studio, QR hidden until assigned or toggled)
  const [canvasMode, setCanvasMode] = useState('ai_full'); // 'ai_full' | 'structured'
  const [patternId, setPatternId] = useState(STAND_PATTERNS[0].id);
  const [patternGroup, setPatternGroup] = useState('all');
  const [preset, setPreset] = useState('stand_4x6');
  const [widthMm, setWidthMm] = useState(101.6);
  const [heightMm, setHeightMm] = useState(152.4);
  const [colorMode, setColorMode] = useState('cmyk');
  const [showBleedGuides, setShowBleedGuides] = useState(false);

  // Editable Card Details
  const [customBizName, setCustomBizName] = useState('');
  const [customTagline, setCustomTagline] = useState('');
  const [customQuote, setCustomQuote] = useState('');
  const [customHighlights, setCustomHighlights] = useState('');
  const [customAddress, setCustomAddress] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customHours, setCustomHours] = useState('');
  const [customAccentColor, setCustomAccentColor] = useState('#1b66f0');
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [originalLogoUrl, setOriginalLogoUrl] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [masterImageUrl, setMasterImageUrl] = useState('');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [qrMeta, setQrMeta] = useState(null);

  // Bulk QR Assignment & Interactive Overlay Controls
  const [unassignedQrs, setUnassignedQrs] = useState([]);
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [assigningQr, setAssigningQr] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [showQrOverlay, setShowQrOverlay] = useState(false);
  const [qrCoords, setQrCoords] = useState({ x: 73.5, y: 55.0 });
  const [qrWidth, setQrWidth] = useState(134);
  const [qrHeight, setQrHeight] = useState(134);
  const [qrLockAspectRatio, setQrLockAspectRatio] = useState(true);
  const [qrFrameStyle, setQrFrameStyle] = useState('white_card'); // 'transparent' | 'white_card' | 'badge_stars'
  const [qrNudgeStep, setQrNudgeStep] = useState(0.5);

  const [showLogoOverlay, setShowLogoOverlay] = useState(true);
  const [logoCoords, setLogoCoords] = useState({ x: 50.0, y: 13.0 });
  const [logoSize, setLogoSize] = useState(84);
  const [logoShape, setLogoShape] = useState('circle'); // 'circle' | 'transparent' | 'square'
  const [logoNudgeStep, setLogoNudgeStep] = useState(0.5);
  const [bgRemovalTolerance, setBgRemovalTolerance] = useState(42);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isBaked, setIsBaked] = useState(false);
  const [isBaking, setIsBaking] = useState(false);
  const [autoSnapStatus, setAutoSnapStatus] = useState(null);

  // AI Generation & Settings
  const [customAiPrompt, setCustomAiPrompt] = useState('');
  const [variationIndex, setVariationIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [activeProvider, setActiveProvider] = useState('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-image-1');
  const [hasConfiguredKey, setHasConfiguredKey] = useState(false);
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);

  const [feedback, setFeedback] = useState(null); // { type, message }
  const [isExporting300Dpi, setIsExporting300Dpi] = useState(false);
  const [isPrintingDirect, setIsPrintingDirect] = useState(false);

  // Prompt, 3D Mockup & A4 Bulk Print Sheet Modals
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isMockup3DOpen, setIsMockup3DOpen] = useState(false);
  const [isBulkPrintOpen, setIsBulkPrintOpen] = useState(false);
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [promptsData, setPromptsData] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const canvasRef = useRef(null);
  const bgUploadRef = useRef(null);
  const logoUploadRef = useRef(null);

  const buildFullCardPrompt = (overrides = {}) => {
    const name = overrides.name ?? customBizName ?? 'OUR BUSINESS';
    const tagline = overrides.tagline ?? customTagline ?? 'PROFESSIONAL EXCELLENCE & TRUSTED SERVICE';
    const quote = overrides.quote ?? customQuote ?? 'Excellence In Every Service ♡';
    const highlights = overrides.highlights ?? customHighlights ?? '5-STAR RATED | TOP QUALITY | VERIFIED EXCELLENCE';
    const address = overrides.address ?? customAddress ?? 'Vaishali Nagar, Jaipur, Rajasthan';
    const phone = overrides.phone ?? customPhone ?? '+91 98765 43210';
    const hours = overrides.hours ?? customHours ?? '10:00 AM - 10:00 PM';
    const accent = overrides.accentColor ?? customAccentColor ?? '#1b66f0';
    const cat = businessData?.category || 'business';
    const isPvc = preset === 'pvc_card';

    if (isPvc) {
      return `Award-winning direct-to-print 2D luxury graphic design artwork, horizontal CR80 PVC NFC + QR Tap Card (85.6 × 53.98 mm) for "${name}" (${cat}).
MANDATORY PRINT SPECIFICATIONS:
• Left Brand & Circular Logo Zone: Crisp circular logo medallion frame with a subtle metallic ring (100% SOLID PURE WHITE EMPTY INSIDE — zero letters or symbols inside so the real circular business logo bakes seamlessly), bold uppercase brand title "${name}", refined subtitle "${tagline}".
• NFC + Tap Callout: Sleek minimal contactless NFC wave icon paired with a crisp badge "NFC ENABLED · TAP PHONE OR SCAN QR" (clean vector NFC signal symbol only — NO hands or bulky smartphones).
• Contact & Google Reviews: Location "${address}" • Phone "${phone}" • Hours "${hours}", plus official "REVIEW US ON Google" with 5 crisp bright gold stars (★★★★★).
• Right QR Container Zone: Dedicated solid pure-white blank empty square box (~40% card width, subtle rounded border) with ZERO fake QR pixels, ZERO barcodes, ZERO drawings inside so the real assigned QR code bakes cleanly in.
• Visual Craft: Editorial luxury print aesthetic tailored to ${cat} with accent ${accent}, crisp typography, balanced edge-to-edge 100% flat 2D 300 DPI print layout, NO 3D card mockup, NO wooden table.`;
    }

    return `Award-winning direct-to-print 2D commercial graphic design for a 4×6 inch (101.6 × 152.4 mm, 2:3 vertical) NFC + QR Acrylic Table Stand for "${name}" (${cat}).
MANDATORY PRINT SPECIFICATIONS:
• Top-Center Circular Logo Medallion: Prominent centered circular logo placeholder frame with an elegant thin metallic gold rim (100% SOLID PURE WHITE EMPTY INSIDE — zero fake logos, zero letters, zero icons inside so the real circular business logo bakes seamlessly), followed below by bold luxury uppercase display title "${name}", crisp subtitle "${tagline}", and warm cursive quote "${quote}".
• Highlights Strip: Sleek horizontal divider pill reading "${highlights}".
• Mid-Left Contact & Google Reviews: Crisp vector icons for Address ("${address}"), Phone (${phone}), Hours (${hours}), followed by official "REVIEW US ON Google" and 5 bright gold stars (★★★★★).
• Mid-Right NFC + QR Zone: Sleek minimal contactless NFC wave icon badge reading "NFC · TAP PHONE OR SCAN QR" positioned neatly right above a large, crisp, 100% SOLID PURE-WHITE EMPTY SQUARE QR BOX (ZERO fake QR pixels, ZERO barcodes, ZERO drawings inside so the real assigned QR code bakes seamlessly inside).
• Lower Editorial Showcase & Footer: Rich appetizing/luxury atmosphere photography tailored to ${cat} blending smoothly above a clean curved bottom bar in accent ${accent} with WhatsApp, Instagram, Call Us, Directions pills + "Powered by OutPresence".
• Print Standard: 100% flat edge-to-edge front-facing 2D graphic print file, zero wasted dead space, razor-sharp 300 DPI typography, NO hands holding phones, NO 3D tabletop mockup, NO acrylic reflection.`;
  };

  // Load AI Settings summary
  useEffect(() => {
    api
      .raw('/api/admin/ai-settings')
      .then((res) => {
        const d = res?.data;
        if (d) {
          setHasConfiguredKey(Boolean(d.hasOpenAiKey || d.hasGeminiKey));
          const order = Array.isArray(d.imageProviderPriority) ? d.imageProviderPriority : ['openai', 'gemini'];
          const enabledProvider =
            order.find((p) => d.providers?.[p]?.enabledForImages && (d.providers?.[p]?.keysCount || 0) > 0) ||
            order.find((p) => d.providers?.[p]?.enabledForImages) ||
            d.imagePrimaryProvider ||
            d.activeProvider ||
            'openai';
          setActiveProvider(enabledProvider);
          const providerModel = d.providers?.[enabledProvider]?.imageModel;
          if (providerModel) setSelectedModel(providerModel);
          else if (enabledProvider === 'openai') setSelectedModel('gpt-image-1');
          else if (d.imageModel) setSelectedModel(d.imageModel);
        }
      })
      .catch(() => { });
  }, []);

  async function loadUnassignedQrs() {
    try {
      const payload = await api.raw('/api/admin/bulk-qr?status=unassigned&limit=50', { fresh: true });
      setUnassignedQrs(Array.isArray(payload?.data) ? payload.data : []);
    } catch {
      setUnassignedQrs([]);
    }
  }

  useEffect(() => {
    loadUnassignedQrs();
  }, []);

  // Load Businesses list
  useEffect(() => {
    api
      .raw('/api/businesses')
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setBusinesses(list);
        const savedId = typeof window !== 'undefined' ? window.localStorage.getItem('selected_card_studio_business_id') : '';
        const initial =
          (queryBizId && list.some((b) => b._id === queryBizId) && queryBizId) ||
          (activeBusiness?._id && list.some((b) => b._id === activeBusiness._id) && activeBusiness._id) ||
          (savedId && list.some((b) => b._id === savedId) && savedId) ||
          list[0]?._id ||
          '';
        setSelectedBusinessId(initial);
      })
      .catch(() => setBusinesses([]));
  }, [queryBizId, activeBusiness?._id]);

  // Load Selected Business, Profile, QR & Saved Layout
  useEffect(() => {
    if (!selectedBusinessId) return undefined;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('selected_card_studio_business_id', selectedBusinessId);
    }

    let cancelled = false;
    setLoadingBiz(true);

    Promise.all([
      api.get(`/api/businesses/${selectedBusinessId}`, { fresh: true }),
      api.get(`/api/profiles/business/${selectedBusinessId}`, { fresh: true }).catch(() => null),
    ])
      .then(async ([biz, prof]) => {
        if (cancelled || !biz) return;
        setBusinessData(biz);

        const qr = await api.get(`/api/qr/${biz.slug}`).catch(() => null);
        if (cancelled) return;
        if (qr?.pngDataUrl) {
          setQrPngUrl(qr.pngDataUrl);
        } else {
          const origin = typeof window !== 'undefined' ? window.location.origin : 'https://outpresence.app';
          const fallbackQr = await QRCode.toDataURL(`${origin}/p/${biz.slug}`, {
            width: 512,
            margin: 1,
            errorCorrectionLevel: 'H',
          }).catch(() => '');
          setQrPngUrl(fallbackQr);
        }
        setQrMeta(qr || null);

        const cat = (biz.category || '').toLowerCase();
        const isFood = cat.includes('food') || cat.includes('restaurant') || cat.includes('cafe') || cat.includes('bakery');
        const isSalon = cat.includes('salon') || cat.includes('spa');
        const isClinic = cat.includes('clinic') || cat.includes('dental') || cat.includes('hospital');
        const isRealEstate = cat.includes('real') || cat.includes('estate');

        const addr =
          biz.address?.fullAddress ||
          [biz.address?.street, biz.address?.city, biz.address?.state].filter(Boolean).join(', ') ||
          'Vaishali Nagar, Jaipur, Rajasthan';
        const phone = biz.phone || biz.whatsapp || '+91 98765 43210';
        const firstHour = Array.isArray(biz.openingHours) ? biz.openingHours.find((h) => !h.isClosed) : null;
        const hours = firstHour?.open && firstHour?.close ? `${firstHour.open} - ${firstHour.close}` : '10:00 AM - 10:00 PM';
        const quote = isSalon
          ? 'Look Good, Feel Confident ♡'
          : isFood
            ? 'Good Food, Brighter Days ♡'
            : isRealEstate
              ? 'Live In Luxury ♡'
              : isClinic
                ? 'Compassionate Care Always ♡'
                : 'Excellence In Every Service ♡';
        const highlights = isSalon
          ? 'HAIR STYLING | SKIN CARE | RELAXING SPA'
          : isFood
            ? 'FRESH FLAVORS | COZY AMBIENCE | HYGIENIC KITCHEN'
            : isRealEstate
              ? 'PRIME RESIDENCES | VERIFIED TITLES | LUXURY LIVING'
              : isClinic
                ? 'EXPERT DOCTORS | ADVANCED CARE | STERILE CLINIC'
                : '5-STAR RATED | TOP QUALITY | VERIFIED EXCELLENCE';

        const nameUpper = (biz.name || 'MY BUSINESS').toUpperCase();
        const tagUpper = (biz.tagline || 'PROFESSIONAL EXCELLENCE & TRUSTED SERVICE').toUpperCase();
        const accent = prof?.branding?.accentColor || '#1b66f0';
        const resolvedLogo = prof?.branding?.logoUrl || biz.logoUrl || '';

        setCustomBizName(nameUpper);
        setCustomTagline(tagUpper);
        setCustomAddress(addr);
        setCustomPhone(phone);
        setCustomHours(hours);
        setCustomQuote(quote);
        setCustomHighlights(highlights);
        setCustomAccentColor(accent);
        setCustomLogoUrl(resolvedLogo);
        setOriginalLogoUrl('');

        // Restore saved qrLayout from Profile or localStorage
        let layout = prof?.cardDesign?.qrLayout || null;
        if (!layout && typeof window !== 'undefined') {
          try {
            layout = JSON.parse(window.localStorage.getItem(`qr_layout_${selectedBusinessId}`) || 'null');
          } catch {
            layout = null;
          }
        }

        if (layout) {
          if (layout.canvasMode) setCanvasMode(layout.canvasMode);
          else setCanvasMode('ai_full');
          if (layout.patternId) setPatternId(layout.patternId);
          if (layout.heroImageUrl) setHeroImageUrl(layout.heroImageUrl);
          if (layout.masterImageUrl) setMasterImageUrl(layout.masterImageUrl);
          if (layout.qrCoords) setQrCoords(layout.qrCoords);
          if (layout.qrWidth) setQrWidth(layout.qrWidth);
          if (layout.qrHeight) setQrHeight(layout.qrHeight);
          if (layout.qrFrameStyle) setQrFrameStyle(layout.qrFrameStyle);
          if (layout.logoCoords) setLogoCoords(layout.logoCoords);
          if (layout.logoSize) setLogoSize(layout.logoSize);
          setLogoShape(layout.logoShape || 'circle');
          const layoutIsBaked = Boolean(layout.isBaked);
          setIsBaked(layoutIsBaked);
          // When artwork is already baked with real QR + circular logo, keep floating overlays hidden
          setShowQrOverlay(layoutIsBaked ? false : Boolean(biz.qrPermanentId) && Boolean(layout.showQrOverlay));
          setShowLogoOverlay(layoutIsBaked ? false : layout.showLogoOverlay !== undefined ? layout.showLogoOverlay : true);
        } else {
          setCanvasMode('ai_full');
          setHeroImageUrl('');
          setMasterImageUrl('');
          setLogoShape('circle');
          setShowQrOverlay(false);
          setShowLogoOverlay(true);
          setIsBaked(false);
        }

        setCustomAiPrompt(
          buildFullCardPrompt({
            name: nameUpper,
            tagline: tagUpper,
            quote,
            highlights,
            address: addr,
            phone,
            hours,
            accentColor: accent,
          })
        );
      })
      .catch(() => { })
      .finally(() => {
        if (!cancelled) setLoadingBiz(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBusinessId]);

  const applyPresetPositions = (presetId) => {
    const isPvc = presetId === 'pvc_card';
    setQrCoords(isPvc ? { x: 78, y: 52 } : { x: 73.5, y: 56.0 });
    setQrWidth(isPvc ? 84 : 134);
    setQrHeight(isPvc ? 84 : 134);
    setLogoCoords(isPvc ? { x: 19, y: 36 } : { x: 50.0, y: 13.0 });
    setLogoSize(isPvc ? 58 : 84);
    setLogoShape('circle');
    setShowQrOverlay(true);
    setShowLogoOverlay(true);
  };

  const handlePresetChange = (presetId) => {
    setPreset(presetId);
    const p = PRESETS.find((x) => x.id === presetId);
    if (p) {
      setWidthMm(p.width);
      setHeightMm(p.height);
    }
    applyPresetPositions(presetId);
  };

  // Pointer Drag Handlers
  const handleOverlayDragStart = (setter) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canvasElem = canvasRef.current;
    if (!canvasElem) return;

    const onPointerMove = (mv) => {
      const rect = canvasElem.getBoundingClientRect();
      const cx = mv.clientX ?? mv.touches?.[0]?.clientX;
      const cy = mv.clientY ?? mv.touches?.[0]?.clientY;
      if (cx === undefined || cy === undefined) return;
      const xPct = Math.max(4, Math.min(96, ((cx - rect.left) / rect.width) * 100));
      const yPct = Math.max(4, Math.min(96, ((cy - rect.top) / rect.height) * 100));
      setter({ x: Number(xPct.toFixed(1)), y: Number(yPct.toFixed(1)) });
    };

    const onPointerUp = () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove);
    window.addEventListener('touchend', onPointerUp);
  };

  // Multi-Handle QR Resize
  const handleQrResizeStart = (handle) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canvasElem = canvasRef.current;
    if (!canvasElem) return;
    const startX = e.clientX ?? e.touches?.[0]?.clientX;
    const startY = e.clientY ?? e.touches?.[0]?.clientY;
    const startW = qrWidth;
    const startH = qrHeight;
    const rect = canvasElem.getBoundingClientRect();
    const startCX = qrCoords.x;
    const startCY = qrCoords.y;

    const onMove = (mv) => {
      const cx = mv.clientX ?? mv.touches?.[0]?.clientX;
      const cy = mv.clientY ?? mv.touches?.[0]?.clientY;
      if (cx === undefined || cy === undefined) return;
      const dx = cx - startX;
      const dy = cy - startY;

      let newW = startW;
      let newH = startH;
      let newCX = startCX;
      let newCY = startCY;

      if (handle === 'e') {
        newW = Math.max(40, Math.min(260, startW + dx));
        if (qrLockAspectRatio) newH = newW;
        newCX = startCX + ((newW - startW) / 2 / rect.width) * 100;
      } else if (handle === 'w') {
        newW = Math.max(40, Math.min(260, startW - dx));
        if (qrLockAspectRatio) newH = newW;
        newCX = startCX - ((newW - startW) / 2 / rect.width) * 100;
      } else if (handle === 's') {
        newH = Math.max(40, Math.min(260, startH + dy));
        if (qrLockAspectRatio) newW = newH;
        newCY = startCY + ((newH - startH) / 2 / rect.height) * 100;
      } else if (handle === 'n') {
        newH = Math.max(40, Math.min(260, startH - dy));
        if (qrLockAspectRatio) newW = newH;
        newCY = startCY - ((newH - startH) / 2 / rect.height) * 100;
      } else if (handle === 'se') {
        const delta = (dx + dy) / 2;
        newW = Math.max(40, Math.min(260, startW + delta));
        newH = qrLockAspectRatio ? newW : Math.max(40, Math.min(260, startH + dy));
        newCX = startCX + ((newW - startW) / 2 / rect.width) * 100;
        newCY = startCY + ((newH - startH) / 2 / rect.height) * 100;
      } else if (handle === 'sw') {
        const delta = (-dx + dy) / 2;
        newW = Math.max(40, Math.min(260, startW + delta));
        newH = qrLockAspectRatio ? newW : Math.max(40, Math.min(260, startH + dy));
        newCX = startCX - ((newW - startW) / 2 / rect.width) * 100;
        newCY = startCY + ((newH - startH) / 2 / rect.height) * 100;
      } else if (handle === 'ne') {
        const delta = (dx - dy) / 2;
        newW = Math.max(40, Math.min(260, startW + delta));
        newH = qrLockAspectRatio ? newW : Math.max(40, Math.min(260, startH - dy));
        newCX = startCX + ((newW - startW) / 2 / rect.width) * 100;
        newCY = startCY - ((newH - startH) / 2 / rect.height) * 100;
      } else if (handle === 'nw') {
        const delta = (-dx - dy) / 2;
        newW = Math.max(40, Math.min(260, startW + delta));
        newH = qrLockAspectRatio ? newW : Math.max(40, Math.min(260, startH - dy));
        newCX = startCX - ((newW - startW) / 2 / rect.width) * 100;
        newCY = startCY - ((newH - startH) / 2 / rect.height) * 100;
      }

      setQrWidth(Math.round(newW));
      setQrHeight(Math.round(newH));
      setQrCoords({
        x: Number(Math.max(5, Math.min(95, newCX)).toFixed(1)),
        y: Number(Math.max(5, Math.min(95, newCY)).toFixed(1)),
      });
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
  };

  const handleLogoResizeStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX ?? e.touches?.[0]?.clientX;
    const startY = e.clientY ?? e.touches?.[0]?.clientY;
    const startSize = logoSize;

    const onMove = (mv) => {
      const cx = mv.clientX ?? mv.touches?.[0]?.clientX;
      const cy = mv.clientY ?? mv.touches?.[0]?.clientY;
      if (cx === undefined || cy === undefined) return;
      const delta = (cx - startX + (cy - startY)) / 2;
      setLogoSize(Math.round(Math.max(30, Math.min(220, startSize + delta))));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
  };

  // Auto-Fit Both White Boxes (using connected-component detection so top-center circular logos & right QR squares snap accurately)
  const detectAndSnapAll = async () => {
    const targetSrc = isBaked && masterImageUrl ? masterImageUrl : heroImageUrl;
    if (isBaked && masterImageUrl) {
      setHeroImageUrl(masterImageUrl);
      setIsBaked(false);
    }
    if (!targetSrc) {
      applyPresetPositions(preset);
      return;
    }

    setAutoSnapStatus('detecting');
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const srcUrl = formatImageUrl(targetSrc, true);
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = srcUrl;
      });

      const isPvc = preset === 'pvc_card';
      const SCAN_W = 320;
      const SCAN_H = isPvc ? 200 : 480;
      const offscreen = document.createElement('canvas');
      offscreen.width = SCAN_W;
      offscreen.height = SCAN_H;
      const ctx = offscreen.getContext('2d');
      ctx.drawImage(img, 0, 0, SCAN_W, SCAN_H);
      const { data } = ctx.getImageData(0, 0, SCAN_W, SCAN_H);

      const isPureWhite = (x, y) => {
        const i = (y * SCAN_W + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        return r > 222 && g > 222 && b > 222 && Math.max(r, g, b) - Math.min(r, g, b) < 30;
      };

      const findComponent = (xMinPct, xMaxPct, yMinPct, yMaxPct, minPx, maxWPct, maxHPct) => {
        const x0 = Math.max(0, Math.round(SCAN_W * xMinPct));
        const x1 = Math.min(SCAN_W - 1, Math.round(SCAN_W * xMaxPct));
        const y0 = Math.max(0, Math.round(SCAN_H * yMinPct));
        const y1 = Math.min(SCAN_H - 1, Math.round(SCAN_H * yMaxPct));
        const visited = new Uint8Array(SCAN_W * SCAN_H);
        let bestCompact = null;
        let bestFallback = null;
        const qx = [];
        const qy = [];

        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const idx = y * SCAN_W + x;
            if (visited[idx] || !isPureWhite(x, y)) continue;
            qx.length = 0;
            qy.length = 0;
            qx.push(x);
            qy.push(y);
            visited[idx] = 1;
            let head = 0, count = 0;
            let minX = x, maxX = x, minY = y, maxY = y;
            while (head < qx.length) {
              const cx = qx[head], cy = qy[head];
              head++;
              count++;
              if (cx < minX) minX = cx;
              if (cx > maxX) maxX = cx;
              if (cy < minY) minY = cy;
              if (cy > maxY) maxY = cy;
              const neighbors = [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]];
              for (const [nx, ny] of neighbors) {
                if (nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1) {
                  const ni = ny * SCAN_W + nx;
                  if (!visited[ni] && isPureWhite(nx, ny)) {
                    visited[ni] = 1;
                    qx.push(nx);
                    qy.push(ny);
                  }
                }
              }
            }
            if (count < minPx) continue;
            const bw = maxX - minX + 1;
            const bh = maxY - minY + 1;
            if (bw > SCAN_W * maxWPct || bh > SCAN_H * maxHPct) continue;
            const aspect = Math.min(bw, bh) / Math.max(bw, bh);
            const fill = count / (bw * bh);
            const cand = {
              count,
              x: Math.round((((minX + maxX) / 2) / SCAN_W) * 1000) / 10,
              y: Math.round((((minY + maxY) / 2) / SCAN_H) * 1000) / 10,
              sizePx: Math.round((Math.min(bw, bh) / SCAN_W) * 380),
            };
            if (aspect >= 0.62 && fill >= 0.48) {
              if (!bestCompact || cand.count > bestCompact.count) bestCompact = cand;
            }
            if (!bestFallback || cand.count > bestFallback.count) bestFallback = cand;
          }
        }
        return bestCompact || bestFallback;
      };

      const logoMatch = isPvc
        ? findComponent(0.04, 0.44, 0.08, 0.72, 120, 0.38, 0.65)
        : findComponent(0.08, 0.92, 0.02, 0.32, 180, 0.45, 0.30);

      if (logoMatch) {
        setLogoCoords({ x: logoMatch.x, y: logoMatch.y });
        setLogoSize(Math.max(48, Math.min(130, Math.round(logoMatch.sizePx * 0.94))));
      } else {
        setLogoCoords(isPvc ? { x: 19, y: 36 } : { x: 50, y: 13 });
        setLogoSize(isPvc ? 58 : 84);
      }
      setLogoShape('circle');
      setShowLogoOverlay(true);

      const qrMatch = isPvc
        ? findComponent(0.54, 0.97, 0.14, 0.88, 400, 0.48, 0.78)
        : findComponent(0.42, 0.97, 0.30, 0.82, 500, 0.56, 0.46);

      if (qrMatch) {
        setQrCoords({ x: qrMatch.x, y: qrMatch.y });
        const fittedQr = Math.max(72, Math.min(165, Math.round(qrMatch.sizePx * 0.90)));
        setQrWidth(fittedQr);
        setQrHeight(fittedQr);
      } else {
        setQrCoords(isPvc ? { x: 78, y: 52 } : { x: 73.5, y: 56.0 });
        setQrWidth(isPvc ? 84 : 134);
        setQrHeight(isPvc ? 84 : 134);
      }
      setShowQrOverlay(true);
      setAutoSnapStatus('found');
      setTimeout(() => setAutoSnapStatus(null), 2500);
    } catch {
      applyPresetPositions(preset);
      setAutoSnapStatus('found');
      setTimeout(() => setAutoSnapStatus(null), 2500);
    }
  };

  async function saveQrLayout() {
    if (!selectedBusinessId) return;
    const layoutPayload = {
      canvasMode,
      patternId,
      heroImageUrl,
      masterImageUrl,
      qrCoords,
      qrWidth,
      qrHeight,
      qrFrameStyle,
      logoCoords,
      logoSize,
      logoShape,
      showQrOverlay,
      showLogoOverlay,
      isBaked,
    };

    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(`qr_layout_${selectedBusinessId}`, JSON.stringify(layoutPayload));
      }
      await api.put(`/api/profiles/business/${selectedBusinessId}`, {
        'branding.accentColor': customAccentColor,
        'branding.logoUrl': customLogoUrl,
        'cardDesign.qrLayout': layoutPayload,
      });
      await Swal.fire({
        title: 'Layout Saved!',
        text: 'QR position, Brand Logo & Card Studio configuration saved to this business.',
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to save layout.' });
    }
  }

  async function handleSaveApiKey() {
    const cleanKey = apiKeyInput.replace(/[\r\n\s"'`]/g, '').trim();
    if (!cleanKey) return;
    setSavingKey(true);
    try {
      const isOai = cleanKey.startsWith('sk-');
      const payload = isOai
        ? { openaiApiKey: cleanKey, imagePrimaryProvider: 'openai', activeProvider: 'openai', imageModel: selectedModel }
        : { geminiApiKey: cleanKey, imagePrimaryProvider: 'gemini', activeProvider: 'gemini' };
      await api.put('/api/admin/ai-settings', payload);
      setHasConfiguredKey(true);
      setActiveProvider(payload.activeProvider);
      setShowKeyForm(false);
      setApiKeyInput('');
      setFeedback({ type: 'success', message: `API key saved for ${isOai ? `OpenAI (${selectedModel})` : 'Gemini'}.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save API key.' });
    } finally {
      setSavingKey(false);
    }
  }

  async function handleGenerateImage(isRegenerate = false) {
    if (!selectedBusinessId) return;
    setIsGenerating(true);
    setFeedback(null);
    const nextIdx = isRegenerate ? variationIndex + 1 : variationIndex;
    setVariationIndex(nextIdx);

    try {
      const cleanManualKey = apiKeyInput.replace(/[\r\n\s"'`]/g, '').trim();
      const payload = await api.rawPost('/api/admin/generate-stand-image', {
        businessId: selectedBusinessId,
        customPrompt: customAiPrompt,
        variationIndex: nextIdx,
        format: preset === 'pvc_card' ? 'pvc_card' : 'stand_4x6',
        apiKey: cleanManualKey || undefined,
        provider: cleanManualKey ? activeProvider : undefined,
        model: selectedModel,
      });
      const data = payload?.data;
      if (data?.imageUrl || data?.bakedImageUrl) {
        const bl = data.bakedLayout;
        const resolvedHero = bl?.heroImageUrl || data.bakedImageUrl || data.imageUrl;
        setHeroImageUrl(resolvedHero);
        setCanvasMode('ai_full');
        if (bl) {
          if (bl.qrCoords) setQrCoords(bl.qrCoords);
          if (bl.qrWidth) {
            setQrWidth(bl.qrWidth);
            setQrHeight(bl.qrHeight || bl.qrWidth);
          }
          if (bl.logoCoords) setLogoCoords(bl.logoCoords);
          if (bl.logoSize) setLogoSize(bl.logoSize);
          if (bl.masterImageUrl) setMasterImageUrl(bl.masterImageUrl);
          setLogoShape(bl.logoShape || 'circle');
          if (bl.isBaked) {
            // Circular logo & assigned QR are already cleanly fused into the generated artwork
            setShowLogoOverlay(false);
            setShowQrOverlay(false);
            setIsBaked(true);
          } else {
            setShowLogoOverlay(true);
            setShowQrOverlay((prev) => prev || Boolean(businessData?.qrPermanentId));
            setIsBaked(false);
          }
        } else {
          setLogoShape('circle');
          setIsBaked(false);
          detectAndSnapAll();
        }
        setFeedback({
          type: data.apiError ? 'error' : 'success',
          message: data.apiError
            ? `Generated with fallback: ${data.apiError}`
            : bl?.isBaked
              ? 'AI stand generated with your circular logo & assigned QR code already fused in! Click "Adjust Logo / QR" anytime to fine-tune.'
              : 'AI stand artwork generated! Fine-tune your circular logo and QR when ready.',
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Image generation failed.' });
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleBakeArtwork() {
    if (!selectedBusinessId || !heroImageUrl) return;
    setIsBaking(true);
    try {
      const sourceBg = masterImageUrl || heroImageUrl;
      if (!masterImageUrl && !heroImageUrl.includes('stand_')) setMasterImageUrl(heroImageUrl);
      const res = await api.rawPost('/api/admin/bake-stand-artwork', {
        businessId: selectedBusinessId,
        backgroundUrl: sourceBg,
        format: preset === 'pvc_card' ? 'pvc_card' : 'stand_4x6',
        logoCoords,
        qrCoords,
        qrWidth,
        logoSize,
        logoUrl: customLogoUrl,
      });
      if (res?.data?.imageUrl) {
        setHeroImageUrl(res.data.imageUrl);
        setShowQrOverlay(false);
        setShowLogoOverlay(false);
        setIsBaked(true);
        await Swal.fire({
          title: 'Baked Successfully!',
          text: 'Real scannable Google QR and brand logo are now permanently fused into the print artwork.',
          icon: 'success',
          timer: 1800,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Bake failed.' });
    } finally {
      setIsBaking(false);
    }
  }

  async function handleAssignQrCode(codeOverride = '') {
    const cleanCode = (codeOverride || qrCodeInput).trim().toUpperCase();
    if (!selectedBusinessId || !cleanCode) {
      setFeedback({ type: 'error', message: 'Please enter or select an unassigned QR code first.' });
      return;
    }
    setAssigningQr(true);
    setFeedback(null);
    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/assign-by-code', {
        code: cleanCode,
        businessId: selectedBusinessId,
      });

      const updatedBiz = payload?.data?.business;
      const assignedId = updatedBiz?.qrPermanentId || cleanCode;
      setBusinessData((prev) => (prev ? { ...prev, qrPermanentId: assignedId } : prev));
      setBusinesses((prev) =>
        prev.map((b) => (b._id === selectedBusinessId ? { ...b, qrPermanentId: assignedId } : b))
      );
      setQrCodeInput('');

      const qr = await api.get(`/api/qr/${assignedId}`, { fresh: true }).catch(() => null);
      if (qr?.pngDataUrl) {
        setQrPngUrl(qr.pngDataUrl);
        setQrMeta(qr);
      } else if (businessData?.slug) {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://outpresence.app';
        const fallbackQr = await QRCode.toDataURL(`${origin}/p/${assignedId}`, {
          width: 512,
          margin: 1,
          errorCorrectionLevel: 'H',
        }).catch(() => '');
        if (fallbackQr) setQrPngUrl(fallbackQr);
      }

      setShowQrOverlay(true);
      await loadUnassignedQrs();
      setFeedback({
        type: 'info',
        message: payload?.message || `QR Code "${assignedId}" assigned and placed on this design!`,
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to assign QR code.' });
    } finally {
      setAssigningQr(false);
    }
  }

  async function handleRemoveLogo() {
    setCustomLogoUrl('');
    setOriginalLogoUrl('');
    setShowLogoOverlay(false);
    if (selectedBusinessId) {
      await Promise.all([
        api.put(`/api/businesses/${selectedBusinessId}`, { logoUrl: '' }),
        api.put(`/api/profiles/business/${selectedBusinessId}`, { 'branding.logoUrl': '' }),
      ]).catch(() => { });
    }
    setFeedback({ type: 'info', message: 'Brand logo removed and profile updated.' });
  }

  async function handleUploadFile(e, type) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploadingImage(true);
    setFeedback(null);

    // Instant local preview so the image shows up immediately while uploading
    const reader = new FileReader();
    reader.onload = (evt) => {
      const localUrl = evt.target?.result;
      if (!localUrl) return;
      if (type === 'logo') {
        setCustomLogoUrl(localUrl);
        setShowLogoOverlay(true);
      } else {
        setHeroImageUrl(localUrl);
        setMasterImageUrl(localUrl);
        setIsBaked(false);
        setCanvasMode('ai_full');
      }
    };
    reader.readAsDataURL(file);

    try {
      const res = await api.upload(file, 'image');
      const url = res?.fullUrl || res?.url || res?.relativePath;
      if (url) {
        if (type === 'logo') {
          setCustomLogoUrl(url);
          setOriginalLogoUrl('');
          setShowLogoOverlay(true);
          if (selectedBusinessId) {
            await Promise.all([
              api.put(`/api/businesses/${selectedBusinessId}`, { logoUrl: url }),
              api.put(`/api/profiles/business/${selectedBusinessId}`, { 'branding.logoUrl': url }),
            ]).catch(() => { });
          }
          setFeedback({ type: 'info', message: 'Brand logo uploaded and saved to business profile.' });
        } else {
          setHeroImageUrl(url);
          setMasterImageUrl(url);
          setIsBaked(false);
          setCanvasMode('ai_full');
          setFeedback({ type: 'info', message: 'Custom stand background uploaded.' });
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Upload failed.' });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleRemoveBackground() {
    if (!customLogoUrl) return;
    setIsRemovingBg(true);
    try {
      if (!originalLogoUrl) setOriginalLogoUrl(customLogoUrl);
      const { blob, dataUrl } = await removeImageBackground(formatImageUrl(customLogoUrl), {
        tolerance: bgRemovalTolerance,
        feather: true,
      });
      setCustomLogoUrl(dataUrl);
      setLogoShape('transparent');
      setShowLogoOverlay(true);

      const file = new File([blob], `logo-transparent-${Date.now()}.png`, { type: 'image/png' });
      const res = await api.upload(file, 'image').catch(() => null);
      const serverUrl = res?.fullUrl || res?.url;
      if (serverUrl && selectedBusinessId) {
        setCustomLogoUrl(serverUrl);
        await Promise.all([
          api.put(`/api/businesses/${selectedBusinessId}`, { logoUrl: serverUrl }),
          api.put(`/api/profiles/business/${selectedBusinessId}`, { 'branding.logoUrl': serverUrl }),
        ]).catch(() => { });
      }
      setFeedback({ type: 'info', message: 'Logo background removed cleanly!' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Background removal failed.' });
    } finally {
      setIsRemovingBg(false);
    }
  }

  async function prepareCanvasImagesForCapture(element) {
    if (!element) return () => { };
    const imgElements = Array.from(element.querySelectorAll('img'));
    const originalSrcs = new Map();
    await Promise.all(
      imgElements.map(async (img) => {
        const src = img.currentSrc || img.src;
        if (!src) return;
        originalSrcs.set(img, img.src);
        if (!src.startsWith('data:')) {
          const dataUrl = await toBase64DataUrl(src).catch(() => '');
          if (dataUrl) img.src = dataUrl;
        }
      })
    );
    return () => {
      originalSrcs.forEach((origSrc, img) => {
        if (img && origSrc) img.src = origSrc;
      });
    };
  }

  async function captureCanvasPngDataUrl(scale = 3) {
    if (!canvasRef.current) return '';
    let restoreImages = () => { };
    try {
      await new Promise((r) => setTimeout(r, 120));
      const element = canvasRef.current;
      restoreImages = await prepareCanvasImagesForCapture(element);
      if (document.fonts?.ready) await document.fonts.ready;

      const canvas = await html2canvas(element, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FFFFFF',
        logging: false,
      });
      return canvas.toDataURL('image/png', 1.0);
    } finally {
      restoreImages();
    }
  }

  async function handleDownload300Dpi() {
    if (!canvasRef.current) return;
    setIsExporting300Dpi(true);
    try {
      const dataUrl = await captureCanvasPngDataUrl(4);
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `${businessData?.slug || 'outpresence'}-${preset}-300dpi.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || '300 DPI export failed.' });
    } finally {
      setIsExporting300Dpi(false);
    }
  }

  async function handlePrintDirect() {
    if (!canvasRef.current) return;
    let restoreImages = () => { };
    setIsPrintingDirect(true);
    try {
      await new Promise((r) => setTimeout(r, 120));
      const element = canvasRef.current;
      restoreImages = await prepareCanvasImagesForCapture(element);
      if (document.fonts?.ready) await document.fonts.ready;

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FFFFFF',
        logging: false,
      });

      const imgDataUrl = canvas.toDataURL('image/png');
      const isPvc = preset === 'pvc_card';
      const printW = isPvc ? '85.6mm' : `${widthMm}mm`;
      const printH = isPvc ? '53.98mm' : `${heightMm}mm`;
      const pageSize = isPvc ? '85.6mm 53.98mm landscape' : `${widthMm}mm ${heightMm}mm portrait`;

      const existing = document.getElementById('direct-stand-print-frame');
      if (existing) existing.remove();

      const iframe = document.createElement('iframe');
      iframe.id = 'direct-stand-print-frame';
      iframe.style.position = 'fixed';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${customBizName} Print</title><style>
        @page { size: ${pageSize}; margin: 0mm; }
        body { margin: 0; padding: 0; display:flex; align-items:center; justify-content:center; width:100%; height:100%; background:#FFF; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
        img { width: ${printW}; height: ${printH}; object-fit: fill; display:block; }
      </style></head><body><img src="${imgDataUrl}" /></body></html>`);
      doc.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }, 250);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Direct print failed.' });
    } finally {
      restoreImages();
      setIsPrintingDirect(false);
    }
  }

  async function openPromptModal() {
    if (!selectedBusinessId) return;
    setIsPromptModalOpen(true);
    setLoadingPrompt(true);
    try {
      const payload = await api.rawPost('/api/admin/ai-generate-prompt', {
        businessId: selectedBusinessId,
        format: preset === 'pvc_card' ? 'pvc_card' : 'stand_4x6',
      });
      setPromptsData(payload?.data || null);
    } catch {
      setPromptsData(null);
    } finally {
      setLoadingPrompt(false);
    }
  }

  const filteredPatterns = useMemo(
    () => STAND_PATTERNS.filter((p) => matchPatternGroup(p, patternGroup)),
    [patternGroup]
  );

  const currentPatternIdx = STAND_PATTERNS.findIndex((p) => p.id === patternId);
  const currentPatternObj = STAND_PATTERNS[currentPatternIdx >= 0 ? currentPatternIdx : 0];
  const isPvc = preset === 'pvc_card';

  const canvasBoxStyle = isPvc
    ? { width: '100%', maxWidth: '420px', aspectRatio: `${widthMm} / ${heightMm}` }
    : { width: '100%', maxWidth: '370px', aspectRatio: `${widthMm} / ${heightMm}` };

  return (
    <div className="space-y-6 pb-14">
      <PageHeader
        eyebrow="Print & Creative"
        title="Custom Stand & Tap Card Studio"
        description="Design 4×6 Acrylic Stands or CR80 PVC Tap Cards with 20 instant architectural templates or full-bleed AI artwork + draggable QR/Logo."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select business for Card Studio"
              value={selectedBusinessId}
              onChange={(e) => setSelectedBusinessId(e.target.value)}
              className="max-w-[230px] rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-900 focus:border-brand-500 focus:outline-none"
            >
              {businesses.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
            <Link href="/admin/settings">
              <Button variant="secondary" size="sm">
                <KeyRound className="h-3.5 w-3.5" /> AI Keys
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={handleDownload300Dpi} loading={isExporting300Dpi}>
              <Download className="h-3.5 w-3.5" /> 300 DPI PNG
            </Button>
            <Button variant="brand" size="sm" onClick={handlePrintDirect} loading={isPrintingDirect}>
              <Printer className="h-3.5 w-3.5" /> Print Direct
            </Button>
          </div>
        }
      />

      {feedback && (
        <Alert tone={feedback.type === 'error' ? 'error' : 'info'} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {loadingBiz ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-ink-100 bg-white py-24 text-sm text-ink-500">
          <Spinner className="h-5 w-5 text-brand-600" /> Loading business artwork & live QR code...
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          {/* LEFT WORKBENCH: Custom Design, Logo, Prompt & QR Assignment Controls */}
          <div className="space-y-5">
            {/* 1. Studio Mode & Physical Dimensions */}
            <Panel>
              <PanelHeader
                icon={Layers}
                title="1. Studio Mode & Physical Dimensions"
                actions={
                  <div className="flex rounded-xl border border-ink-200 bg-ink-50 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setCanvasMode('ai_full')}
                      className={`rounded-lg px-3 py-1.5 transition ${canvasMode === 'ai_full' ? 'bg-brand-600 text-white shadow-xs' : 'text-ink-600 hover:text-ink-900'
                        }`}
                    >
                      Custom AI / Artwork + Logo
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvasMode('structured')}
                      className={`rounded-lg px-3 py-1.5 transition ${canvasMode === 'structured' ? 'bg-ink-900 text-white shadow-xs' : 'text-ink-600 hover:text-ink-900'
                        }`}
                    >
                      20 Structured Templates
                    </button>
                  </div>
                }
              />
              <div className="space-y-4 p-5">
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePresetChange(p.id)}
                      className={`rounded-xl border p-3 text-left transition ${preset === p.id
                        ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100'
                        : 'border-ink-200 bg-white hover:border-ink-300'
                        }`}
                    >
                      <p className="text-xs font-bold text-ink-900">{p.label.split(' (')[0]}</p>
                      <p className="mt-0.5 text-[11px] text-ink-500">
                        {p.width} × {p.height} mm
                      </p>
                    </button>
                  ))}
                </div>

                {preset === 'custom' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-ink-700">
                      Width (mm)
                      <input type="number" step="0.1" className={`${inputClass} mt-1`} value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value) || 105)} />
                    </label>
                    <label className="text-xs font-semibold text-ink-700">
                      Height (mm)
                      <input type="number" step="0.1" className={`${inputClass} mt-1`} value={heightMm} onChange={(e) => setHeightMm(Number(e.target.value) || 148)} />
                    </label>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink-600">Color Space:</span>
                    {['cmyk', 'rgb'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setColorMode(m)}
                        className={`rounded-lg px-2.5 py-1 font-bold uppercase ${colorMode === m ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-600'
                          }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 font-semibold text-ink-700">
                    <input
                      type="checkbox"
                      checked={showBleedGuides}
                      onChange={(e) => setShowBleedGuides(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600"
                    />
                    Show 3mm Safe Bleed Guide
                  </label>
                </div>
              </div>
            </Panel>

            {/* 2. Brand Logo Upload + 1-Click Magic Background Remover (Always Visible) */}
            <Panel>
              <PanelHeader
                icon={Upload}
                title="2. Business Brand Logo & Background Remover"
                description="Upload client logo (works on both custom AI stands & structured templates)"
                actions={
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-700">
                    <input
                      type="checkbox"
                      checked={showLogoOverlay}
                      onChange={(e) => setShowLogoOverlay(e.target.checked)}
                      className="h-4 w-4 rounded border-ink-300 text-brand-600"
                    />
                    Show on Canvas
                  </label>
                }
              />
              <div className="space-y-4 p-5">
                <input
                  ref={logoUploadRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadFile(e, 'logo')}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300 bg-white shadow-2xs">
                      {customLogoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={formatImageUrl(customLogoUrl, true)}
                          alt="Business Logo"
                          className="h-full w-full object-contain p-0.5"
                        />
                      ) : (
                        <span className="text-[10px] font-bold uppercase text-amber-700">Logo</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink-900">
                        {customLogoUrl ? 'Brand Logo Uploaded & Active' : 'Upload Business Logo'}
                      </p>
                      <p className="text-[11px] text-ink-500">
                        {customLogoUrl
                          ? 'Saved to business profile · drag on canvas to reposition'
                          : 'PNG with transparent background or JPG/SVG supported'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="brand"
                      onClick={() => logoUploadRef.current?.click()}
                      loading={uploadingImage}
                    >
                      <Upload className="h-3.5 w-3.5" /> {customLogoUrl ? 'Change Logo' : 'Upload Logo'}
                    </Button>
                    {customLogoUrl && (
                      <Button size="sm" variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={handleRemoveLogo}>
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </Button>
                    )}
                  </div>
                </div>

                {customLogoUrl && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-950">1-Click Background Remover</span>
                        {originalLogoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomLogoUrl(originalLogoUrl);
                              setOriginalLogoUrl('');
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" /> Revert
                          </button>
                        )}
                      </div>
                      <Button size="sm" variant="secondary" onClick={handleRemoveBackground} loading={isRemovingBg} className="w-full justify-center">
                        <Eraser className="h-3.5 w-3.5" /> {isRemovingBg ? 'Removing Background...' : 'Remove Background (Transparent PNG)'}
                      </Button>
                      <div className="flex gap-1 text-[10px]">
                        {[
                          { label: 'Subtle', val: 28 },
                          { label: 'Standard', val: 42 },
                          { label: 'Aggressive', val: 60 },
                        ].map((lvl) => (
                          <button
                            key={lvl.val}
                            type="button"
                            onClick={() => setBgRemovalTolerance(lvl.val)}
                            className={`flex-1 rounded px-1.5 py-1 font-semibold ${bgRemovalTolerance === lvl.val ? 'bg-indigo-600 text-white' : 'bg-white border border-indigo-200 text-indigo-800'
                              }`}
                          >
                            {lvl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 rounded-xl border border-ink-100 bg-ink-50/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-ink-800">Logo Shape & Size</span>
                        <div className="flex gap-1">
                          {[
                            { id: 'transparent', label: 'Transparent' },
                            { id: 'circle', label: 'Circle' },
                            { id: 'square', label: 'Square' },
                          ].map((sh) => (
                            <button
                              key={sh.id}
                              type="button"
                              onClick={() => setLogoShape(sh.id)}
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${logoShape === sh.id ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-600'
                                }`}
                            >
                              {sh.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="grid grid-cols-3 gap-1">
                          <span />
                          <button type="button" onClick={() => setLogoCoords((p) => ({ ...p, y: Number((p.y - logoNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowUp className="h-3 w-3" /></button>
                          <span />
                          <button type="button" onClick={() => setLogoCoords((p) => ({ ...p, x: Number((p.x - logoNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowLeft className="h-3 w-3" /></button>
                          <button type="button" onClick={() => setLogoCoords({ x: 50, y: 14 })} className="rounded border bg-white p-1 text-[9px] font-bold hover:bg-ink-100" title="Snap Top Center">C</button>
                          <button type="button" onClick={() => setLogoCoords((p) => ({ ...p, x: Number((p.x + logoNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowRight className="h-3 w-3" /></button>
                          <span />
                          <button type="button" onClick={() => setLogoCoords((p) => ({ ...p, y: Number((p.y + logoNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowDown className="h-3 w-3" /></button>
                          <span />
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex gap-1">
                            {[64, 84, 104].map((px) => (
                              <button
                                key={px}
                                type="button"
                                onClick={() => setLogoSize(px)}
                                className={`rounded px-1.5 py-0.5 font-mono font-bold ${logoSize === px ? 'bg-ink-900 text-white' : 'bg-white border border-ink-200'}`}
                              >
                                {px}px
                              </button>
                            ))}
                          </div>
                          <p className="font-mono text-[10px] text-ink-500">X: {logoCoords.x}% · Y: {logoCoords.y}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Panel>

            {/* 3. Custom AI Master Prompt & Artwork Generator / Upload (Always Visible) */}
            <Panel>
              <PanelHeader
                icon={Sparkles}
                title="3. Custom AI Prompt, Themes & Artwork Upload"
                description="Design bespoke cards from a prompt or upload custom ChatGPT / Designer artwork"
                actions={
                  <Button size="sm" variant="secondary" onClick={openPromptModal}>
                    <Wand2 className="h-3.5 w-3.5" /> Master Prompts
                  </Button>
                }
              />
              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-800"
                  >
                    <option value="gpt-image-1">OpenAI GPT-Image-1</option>
                    <option value="gpt-image-1-mini">OpenAI GPT-Image-1 Mini</option>
                    <option value="gpt-image-1.5">OpenAI GPT-Image-1.5</option>
                    <option value="dall-e-3">OpenAI DALL-E 3</option>
                    <option value="imagen-3.0-generate-002">Google Imagen 3</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowKeyForm((s) => !s)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${hasConfiguredKey ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                  >
                    <KeyRound className="h-3 w-3" /> {hasConfiguredKey ? 'API Key Ready' : 'Quick API Key'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustomAiPrompt(buildFullCardPrompt())}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" /> Sync Details into Prompt
                  </button>
                </div>

                {showKeyForm && (
                  <div className="flex gap-2 rounded-xl border border-ink-200 bg-ink-50 p-3">
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value.replace(/[\r\n\s"'`]/g, '').trim())}
                      placeholder="Paste OpenAI (sk-...) or Gemini (AIza...) key"
                      className={`${inputClass} flex-1 font-mono text-xs`}
                    />
                    <Button size="sm" variant="brand" onClick={handleSaveApiKey} loading={savingKey}>
                      Save
                    </Button>
                  </div>
                )}

                <textarea
                  rows={4}
                  value={customAiPrompt}
                  onChange={(e) => setCustomAiPrompt(e.target.value)}
                  placeholder="Describe the custom card / acrylic stand artwork (e.g. Ultra-realistic 4x6 vertical stand with space for logo & custom branding)..."
                  className={`${inputClass} font-mono text-[11px]`}
                />

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_STYLES.map((st) => (
                    <button
                      key={st.label}
                      type="button"
                      onClick={() => setCustomAiPrompt(`${buildFullCardPrompt()}\nVisual Theme: ${st.suffix}`)}
                      className="rounded-full border border-ink-200 bg-ink-50 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-brand-400 hover:bg-white"
                    >
                      + {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-ink-100 pt-3">
                  <Button variant="brand" onClick={() => handleGenerateImage(false)} loading={isGenerating}>
                    <Sparkles className="h-4 w-4" /> Generate Full AI Card
                  </Button>
                  <Button variant="secondary" onClick={() => handleGenerateImage(true)} disabled={isGenerating}>
                    <RefreshCw className="h-4 w-4" /> Regenerate
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      await navigator.clipboard.writeText(customAiPrompt || '').catch(() => { });
                      setCopiedPrompt(true);
                      setTimeout(() => setCopiedPrompt(false), 2000);
                    }}
                  >
                    {copiedPrompt ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    {copiedPrompt ? 'Prompt Copied!' : 'Copy ChatGPT Prompt'}
                  </Button>
                  <input
                    ref={bgUploadRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadFile(e, 'bg')}
                  />
                  <Button variant="secondary" onClick={() => bgUploadRef.current?.click()} loading={uploadingImage}>
                    <Upload className="h-4 w-4" /> Upload Artwork / ChatGPT Image
                  </Button>
                  {heroImageUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600"
                      onClick={() => {
                        setHeroImageUrl('');
                        setMasterImageUrl('');
                        setIsBaked(false);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Clear Image
                    </Button>
                  )}
                </div>
              </div>
            </Panel>

            {/* 4. Assign QR Code & Precision Overlay Studio (Post-Design Step) */}
            <Panel>
              <PanelHeader
                icon={QrCode}
                title="4. Assign & Place QR Code (After Custom Design)"
                description="Design with your logo & prompt first — then assign a physical QR code or toggle QR placement"
                actions={
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" variant="brand" onClick={saveQrLayout}>
                      <Save className="h-3.5 w-3.5" /> Save Studio Layout
                    </Button>
                  </div>
                }
              />
              <div className="space-y-4 p-5">
                {/* Current Business QR Assignment Status + Quick Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-200 bg-ink-50/70 p-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${businessData?.qrPermanentId
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {businessData?.qrPermanentId
                          ? `Linked QR: ${businessData.qrPermanentId}`
                          : 'No Physical QR Assigned Yet'}
                      </span>
                      <span className="text-[11px] text-ink-500">
                        {showQrOverlay ? 'QR visible on card' : 'Design-only (QR hidden)'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowQrOverlay((v) => !v)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${showQrOverlay
                      ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                      : 'border border-ink-300 bg-white text-ink-800 hover:bg-ink-100'
                      }`}
                  >
                    {showQrOverlay ? '✓ QR Shown on Card (Hide)' : '+ Place Business QR on Card'}
                  </button>
                </div>

                {/* Inline Physical QR Assignment Form */}
                <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
                      <Link2 className="h-3.5 w-3.5 text-brand-600" />
                      Assign QR Code from Bulk QR Registry
                    </span>
                    <Link href="/admin/qr" className="text-[11px] font-semibold text-brand-700 hover:underline">
                      Open QR Registry →
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {unassignedQrs.length > 0 && (
                      <select
                        value={qrCodeInput}
                        onChange={(e) => setQrCodeInput(e.target.value)}
                        className={`${inputClass} flex-1 min-w-[170px] font-mono text-xs`}
                      >
                        <option value="">Pick unassigned QR ({unassignedQrs.length} available)...</option>
                        {unassignedQrs.map((q) => (
                          <option key={q._id} value={q.code}>
                            {q.code} {q.groupName ? `· ${q.groupName}` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      value={qrCodeInput}
                      onChange={(e) => setQrCodeInput(e.target.value.toUpperCase())}
                      placeholder="Or enter QR Code (e.g. OP-1024)"
                      className={`${inputClass} flex-1 min-w-[160px] font-mono text-xs uppercase`}
                    />
                    <Button
                      size="sm"
                      variant="brand"
                      onClick={() => handleAssignQrCode()}
                      loading={assigningQr}
                      disabled={!qrCodeInput.trim()}
                    >
                      <QrCode className="h-3.5 w-3.5" /> Assign & Place QR
                    </Button>
                  </div>
                </div>

                {/* Fine-Tune QR Position/Size/Style (Shown when QR is active on AI Full Canvas) */}
                {showQrOverlay && canvasMode === 'ai_full' && (
                  <div className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/40 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink-900">Precision QR Overlay Controls</span>
                      <div className="flex flex-wrap gap-1.5">
                        <Button size="sm" variant="secondary" onClick={detectAndSnapAll}>
                          <Wand2 className="h-3 w-3" /> {autoSnapStatus === 'detecting' ? 'Scanning...' : 'Auto-Fit Both'}
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => applyPresetPositions(preset)}>
                          Calibrate 134px
                        </Button>
                        <Button size="sm" variant="secondary" onClick={handleBakeArtwork} loading={isBaking} disabled={!heroImageUrl}>
                          <Sparkles className="h-3 w-3" /> Bake into Image
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {[
                        { id: 'transparent', label: 'Transparent' },
                        { id: 'white_card', label: 'White Card' },
                        { id: 'badge_stars', label: 'Badge + Stars' },
                      ].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setQrFrameStyle(s.id)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${qrFrameStyle === s.id ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-600'
                            }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink-600">Size ({qrWidth}×{qrHeight}px)</span>
                      <div className="flex flex-wrap items-center gap-1">
                        {[84, 115, 124, 134, 142, 150].map((px) => (
                          <button
                            key={px}
                            type="button"
                            onClick={() => {
                              setQrWidth(px);
                              if (qrLockAspectRatio) setQrHeight(px);
                            }}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${qrWidth === px ? 'border-brand-500 bg-brand-600 text-white' : 'border-ink-200 bg-white text-ink-700'
                              }`}
                          >
                            {px}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setQrLockAspectRatio((l) => !l)}
                          className="ml-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700"
                        >
                          {qrLockAspectRatio ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                          {qrLockAspectRatio ? '1:1' : 'Free'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-2">
                      <div className="grid grid-cols-3 gap-1">
                        <span />
                        <button type="button" onClick={() => setQrCoords((p) => ({ ...p, y: Number((p.y - qrNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowUp className="h-3 w-3" /></button>
                        <span />
                        <button type="button" onClick={() => setQrCoords((p) => ({ ...p, x: Number((p.x - qrNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowLeft className="h-3 w-3" /></button>
                        <button type="button" onClick={() => setQrCoords({ x: 50, y: 55 })} className="rounded border bg-white p-1 text-[9px] font-bold hover:bg-ink-100">C</button>
                        <button type="button" onClick={() => setQrCoords((p) => ({ ...p, x: Number((p.x + qrNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowRight className="h-3 w-3" /></button>
                        <span />
                        <button type="button" onClick={() => setQrCoords((p) => ({ ...p, y: Number((p.y + qrNudgeStep).toFixed(1)) }))} className="rounded border bg-white p-1 hover:bg-ink-100"><ArrowDown className="h-3 w-3" /></button>
                        <span />
                      </div>
                      <div className="space-y-1 text-[11px]">
                        <div className="flex gap-1">
                          {[0.2, 0.5, 1.0].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setQrNudgeStep(s)}
                              className={`rounded px-1.5 py-0.5 font-mono font-bold ${qrNudgeStep === s ? 'bg-ink-900 text-white' : 'bg-white border border-ink-200'}`}
                            >
                              {s}%
                            </button>
                          ))}
                        </div>
                        <p className="font-mono text-[10px] text-ink-500">X: {qrCoords.x}% · Y: {qrCoords.y}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Panel>

            {/* 5. 20 Architectural Templates (Visible in Structured mode, or 1-click switch) */}
            {canvasMode === 'structured' && (
              <Panel>
                <PanelHeader
                  icon={Palette}
                  title="5. Choose Stand Pattern (20 Templates)"
                  description={`Showing ${filteredPatterns.length} of 20 print-calibrated patterns`}
                />
                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {PATTERN_GROUPS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setPatternGroup(g.id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${patternGroup === g.id ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
                          }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {filteredPatterns.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPatternId(p.id);
                          setCustomAccentColor(p.accentColor);
                        }}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${patternId === p.id
                          ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100'
                          : 'border-ink-200 bg-white hover:border-ink-300'
                          }`}
                      >
                        <span
                          className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white"
                          style={{ background: p.accentColor }}
                        >
                          {p.number}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-ink-900">{p.name}</p>
                          <p className="truncate text-[10px] text-ink-500">{p.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </Panel>
            )}

            {/* 6. Live Editable Business Details (Synced to Prompt & Structured Cards) */}
            <Panel>
              <PanelHeader
                icon={Palette}
                title="6. Live Business Details & Accent Colors"
                description="Changes sync live into Structured Templates & Master AI Prompt"
                actions={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setCustomAiPrompt(buildFullCardPrompt())}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Sync Prompt
                  </Button>
                }
              />
              <div className="space-y-3 p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-ink-700">
                    Headline Business Name
                    <input className={`${inputClass} mt-1`} value={customBizName} onChange={(e) => setCustomBizName(e.target.value)} />
                  </label>
                  <label className="text-xs font-semibold text-ink-700">
                    Subtitle Tagline
                    <input className={`${inputClass} mt-1`} value={customTagline} onChange={(e) => setCustomTagline(e.target.value)} />
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-ink-700">
                    Cursive Accent Quote
                    <input className={`${inputClass} mt-1`} value={customQuote} onChange={(e) => setCustomQuote(e.target.value)} />
                  </label>
                  <label className="text-xs font-semibold text-ink-700">
                    3-Point Highlights Strip
                    <input className={`${inputClass} mt-1`} value={customHighlights} onChange={(e) => setCustomHighlights(e.target.value)} />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-ink-700">
                  Physical Address
                  <input className={`${inputClass} mt-1`} value={customAddress} onChange={(e) => setCustomAddress(e.target.value)} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-ink-700">
                    Phone
                    <input className={`${inputClass} mt-1`} value={customPhone} onChange={(e) => setCustomPhone(e.target.value)} />
                  </label>
                  <label className="text-xs font-semibold text-ink-700">
                    Visiting Hours
                    <input className={`${inputClass} mt-1`} value={customHours} onChange={(e) => setCustomHours(e.target.value)} />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-ink-700">Accent Swatch:</span>
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCustomAccentColor(hex)}
                      className={`h-6 w-6 rounded-full border-2 ${customAccentColor === hex ? 'border-ink-900 scale-110' : 'border-white'
                        }`}
                      style={{ background: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={customAccentColor}
                    onChange={(e) => setCustomAccentColor(e.target.value)}
                    className="h-7 w-8 cursor-pointer rounded border border-ink-200 bg-white p-0.5"
                  />
                </div>
              </div>
            </Panel>
          </div>

          {/* RIGHT WORKBENCH: Live Print Canvas Preview */}
          <div className="space-y-4">
            <Panel className="sticky top-20 p-5">
              {/* Top QR Status & Quick Controls Bar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${isBaked || showQrOverlay
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                  >
                    <QrCode className="h-3 w-3" />
                    {isBaked
                      ? businessData?.qrPermanentId
                        ? `Baked · Logo + QR (${businessData.qrPermanentId})`
                        : 'Baked · Circular Logo + QR Ready'
                      : showQrOverlay
                        ? businessData?.qrPermanentId
                          ? `QR Active · ${businessData.qrPermanentId}`
                          : 'QR Active'
                        : 'Design First · QR Hidden'}
                  </span>
                  {businessData?.qrPermanentId && !isBaked && (
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-700 border border-ink-200">
                      ID: {businessData.qrPermanentId}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {isBaked && masterImageUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        setHeroImageUrl(masterImageUrl);
                        setIsBaked(false);
                        setLogoShape('circle');
                        setShowLogoOverlay(true);
                        setShowQrOverlay(true);
                      }}
                      className="rounded-lg border border-brand-300 bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 hover:bg-brand-50"
                    >
                      Adjust Logo / QR
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowQrOverlay((v) => !v)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${showQrOverlay
                        ? 'bg-ink-900 text-white hover:bg-ink-800'
                        : 'border border-brand-300 bg-white text-brand-700 hover:bg-brand-50'
                        }`}
                    >
                      {showQrOverlay ? 'Hide QR' : '+ Show QR'}
                    </button>
                  )}
                  {canvasMode === 'ai_full' && heroImageUrl && (
                    <>
                      <button
                        type="button"
                        onClick={detectAndSnapAll}
                        disabled={autoSnapStatus === 'detecting'}
                        className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-[11px] font-bold text-ink-800 hover:bg-ink-100"
                      >
                        {autoSnapStatus === 'detecting' ? 'Scanning...' : 'Auto-Fit Both'}
                      </button>
                      <button
                        type="button"
                        onClick={handleBakeArtwork}
                        disabled={isBaking}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        {isBaking ? 'Baking...' : isBaked ? 'Re-Bake QR & Logo' : 'Bake QR & Logo'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {canvasMode === 'structured' && !isPvc && (
                <div className="mb-3 flex items-center justify-between rounded-xl border border-ink-100 bg-ink-50 px-3 py-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx = (currentPatternIdx - 1 + STAND_PATTERNS.length) % STAND_PATTERNS.length;
                      setPatternId(STAND_PATTERNS[prevIdx].id);
                      setCustomAccentColor(STAND_PATTERNS[prevIdx].accentColor);
                    }}
                    className="rounded-lg p-1 hover:bg-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <span className="font-bold text-ink-900">
                      #{currentPatternObj.number} / {STAND_PATTERNS.length} · {currentPatternObj.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (currentPatternIdx + 1) % STAND_PATTERNS.length;
                      setPatternId(STAND_PATTERNS[nextIdx].id);
                      setCustomAccentColor(STAND_PATTERNS[nextIdx].accentColor);
                    }}
                    className="rounded-lg p-1 hover:bg-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex justify-center">
                <div
                  id="print-canvas-root"
                  ref={canvasRef}
                  style={canvasBoxStyle}
                  className="relative overflow-hidden rounded-xl border border-ink-200 bg-white shadow-xl select-none"
                >
                  {showBleedGuides && (
                    <div className="pointer-events-none absolute inset-2 z-40 rounded-lg border-2 border-dashed border-rose-500/70" />
                  )}

                  {canvasMode === 'ai_full' ? (
                    <div className="relative h-full w-full bg-slate-50">
                      {heroImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={formatImageUrl(heroImageUrl, true)}
                          crossOrigin="anonymous"
                          alt="AI Stand Artwork"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col justify-between bg-gradient-to-b from-slate-50 via-white to-slate-100 p-5 text-center">
                          <div className="h-1.5 w-full rounded-full" style={{ background: customAccentColor }} />
                          <div className="my-auto flex flex-col items-center px-3">
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                              style={{ borderColor: `${customAccentColor}33`, color: customAccentColor, backgroundColor: `${customAccentColor}10` }}
                            >
                              <Sparkles className="h-3 w-3" /> Custom Stand &amp; Logo Canvas
                            </span>
                            <h3 className="mt-3 text-base font-black uppercase tracking-tight text-ink-900">
                              {customBizName || 'YOUR BUSINESS NAME'}
                            </h3>
                            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                              {customTagline || 'CUSTOM BRANDED ARTWORK'}
                            </p>
                            {customQuote && (
                              <p className="mt-2 font-['Caveat',cursive] text-base font-bold" style={{ color: customAccentColor }}>
                                {customQuote}
                              </p>
                            )}
                            <p className="mt-4 max-w-[240px] text-[11px] leading-relaxed text-ink-500">
                              Upload your business logo &amp; generate with the AI prompt (or upload your designer artwork) — then assign the QR code when ready.
                            </p>
                          </div>
                          <div className="rounded-lg border border-dashed border-ink-200 bg-white/80 py-1.5 text-[10px] font-semibold text-ink-400">
                            {showQrOverlay ? 'QR Overlay Enabled' : 'No QR shown until assigned or toggled'}
                          </div>
                        </div>
                      )}

                      {/* Draggable & Resizable QR Code Overlay (Only when enabled!) */}
                      {showQrOverlay && qrPngUrl && (
                        <div
                          onMouseDown={handleOverlayDragStart(setQrCoords)}
                          onTouchStart={handleOverlayDragStart(setQrCoords)}
                          style={{
                            left: `${qrCoords.x}%`,
                            top: `${qrCoords.y}%`,
                            width: `${qrWidth}px`,
                            height: `${qrHeight}px`,
                            transform: 'translate(-50%, -50%)',
                          }}
                          className={`group absolute z-20 cursor-move ${qrFrameStyle === 'white_card'
                            ? 'rounded-xl border border-slate-200 bg-white p-1.5 shadow-md'
                            : qrFrameStyle === 'badge_stars'
                              ? 'rounded-xl border-2 border-amber-400 bg-white p-2 shadow-lg'
                              : 'p-0.5'
                            }`}
                        >
                          <div className="relative h-full w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={qrPngUrl} alt="Live QR" className="h-full w-full object-contain pointer-events-none" />
                            <div className="pointer-events-none absolute inset-0 m-auto flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white p-0.5 shadow">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/logo-transparent.png" alt="OutPresence" className="h-full w-full object-contain" />
                            </div>
                          </div>
                          {!isExporting300Dpi && !isPrintingDirect && (
                            <>
                              {['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'].map((h) => (
                                <span
                                  key={h}
                                  onMouseDown={handleQrResizeStart(h)}
                                  className={`absolute h-2.5 w-2.5 rounded-full border border-white bg-brand-600 opacity-0 transition-opacity group-hover:opacity-100 ${h === 'nw' ? '-left-1 -top-1 cursor-nwse-resize' :
                                    h === 'ne' ? '-right-1 -top-1 cursor-nesw-resize' :
                                      h === 'sw' ? '-left-1 -bottom-1 cursor-nesw-resize' :
                                        h === 'se' ? '-right-1 -bottom-1 cursor-nwse-resize' :
                                          h === 'n' ? '-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize' :
                                            h === 's' ? '-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize' :
                                              h === 'e' ? '-right-1 top-1/2 -translate-y-1/2 cursor-ew-resize' :
                                                '-left-1 top-1/2 -translate-y-1/2 cursor-ew-resize'
                                    }`}
                                />
                              ))}
                              <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink-900 px-1.5 py-0.5 text-[9px] font-bold text-white opacity-0 group-hover:opacity-100">
                                <Move className="mr-0.5 inline h-2.5 w-2.5" /> {qrWidth}px
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      {/* Draggable & Resizable Logo Overlay */}
                      {showLogoOverlay && customLogoUrl && (
                        <div
                          onMouseDown={handleOverlayDragStart(setLogoCoords)}
                          onTouchStart={handleOverlayDragStart(setLogoCoords)}
                          style={{
                            left: `${logoCoords.x}%`,
                            top: `${logoCoords.y}%`,
                            width: `${logoSize}px`,
                            height: `${logoSize}px`,
                            transform: 'translate(-50%, -50%)',
                          }}
                          className={`group absolute z-20 flex cursor-move items-center justify-center overflow-hidden ${logoShape === 'circle'
                            ? 'rounded-full border-2 border-white bg-white shadow-md'
                            : logoShape === 'square'
                              ? 'rounded-xl border-2 border-white bg-white p-1 shadow-md'
                              : ''
                            }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={formatImageUrl(customLogoUrl, true)}
                            crossOrigin="anonymous"
                            alt="Brand Logo"
                            className={`h-full w-full pointer-events-none ${logoShape === 'circle' ? 'object-cover' : 'object-contain'}`}
                          />
                          {!isExporting300Dpi && !isPrintingDirect && (
                            <span
                              onMouseDown={handleLogoResizeStart}
                              className="absolute -bottom-1 -right-1 h-3 w-3 cursor-nwse-resize rounded-full border border-white bg-indigo-600 opacity-0 group-hover:opacity-100"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ) : isPvc ? (
                    /* Horizontal CR80 PVC Tap Card Structured Template */
                    <div className="flex h-full flex-col justify-between bg-white p-3.5 text-slate-900" style={{ borderTop: `5px solid ${customAccentColor}` }}>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {customLogoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={formatImageUrl(customLogoUrl, true)} crossOrigin="anonymous" alt="" className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover" />
                          ) : (
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-base font-black text-white" style={{ background: customAccentColor }}>
                              {(customBizName || 'B').charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h2 className="truncate text-[13.5px] font-black uppercase leading-tight">{customBizName}</h2>
                            <p className="truncate text-[8.5px] font-bold uppercase text-slate-500">{customTagline}</p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[9.5px] font-black text-amber-700 border border-amber-200">
                          ★★★★★ 5.0
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 py-1">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-[10.5px] font-black uppercase tracking-wide" style={{ color: customAccentColor }}>
                            TAP OR SCAN FOR GOOGLE REVIEW
                          </p>
                          <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-700">
                            <MapPin className="h-3 w-3 shrink-0" style={{ color: customAccentColor }} />
                            <span className="truncate">{customAddress}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-700">
                            <Phone className="h-3 w-3 shrink-0" style={{ color: customAccentColor }} />
                            <span>{customPhone}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-600">
                            <Clock className="h-3 w-3 shrink-0" style={{ color: customAccentColor }} />
                            <span className="truncate">{customHours}</span>
                          </div>
                        </div>
                        {showQrOverlay && qrPngUrl ? (
                          <div className="relative h-[88px] w-[88px] shrink-0 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={qrPngUrl} alt="QR" className="h-full w-full object-contain" />
                            <div className="absolute inset-0 m-auto flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white p-0.5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/logo-transparent.png" alt="OutPresence" className="h-full w-full object-contain" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-[88px] w-[88px] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-2 text-center text-slate-400">
                            {!(isExporting300Dpi || isPrintingDirect) && (
                              <>
                                <span className="text-[8.5px] font-extrabold uppercase">QR Slot</span>
                                <span className="mt-0.5 text-[7.5px] leading-tight">Assign later</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[8px] font-bold text-slate-500">
                        <span className="font-['Caveat',cursive] text-[12px] text-slate-800">{customQuote || 'Tap or Scan ♡'}</span>
                        <span className="inline-flex items-center gap-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/logo-transparent.png" alt="OutPresence" width={12} height={12} className="h-3 w-3 object-contain" />
                          <span>Powered by OutPresence</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* Vertical 4x6 Stand Structured Pattern (1..20) */
                    <StandPatternRenderer
                      patternId={patternId}
                      showQr={showQrOverlay && Boolean(qrPngUrl)}
                      data={{
                        name: customBizName,
                        tagline: customTagline,
                        quote: customQuote,
                        highlights: customHighlights,
                        address: customAddress,
                        phone: customPhone,
                        hours: customHours,
                        whatsapp: businessData?.whatsapp || customPhone,
                        instagram: businessData?.socialLinks?.instagram || '',
                        website: businessData?.website || '',
                        slug: businessData?.slug || '',
                        accentColor: customAccentColor,
                        logoUrl: customLogoUrl,
                        qrPngUrl,
                        qrPrintSlotOnly: isExporting300Dpi || isPrintingDirect,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Meta Footer + Print/Export Actions */}
              <div className="mt-4 space-y-2.5">
                {qrMeta && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50 px-3 py-2 text-[11px]">
                    <span className="font-mono font-semibold text-ink-700">
                      {businessData?.qrPermanentId ? `QR ID: ${businessData.qrPermanentId} · ` : ''}/p/{qrMeta.slug}
                    </span>
                    <Link href={`/p/${qrMeta.slug}`} target="_blank" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">
                      Test Live Link <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="brand" onClick={handlePrintDirect} loading={isPrintingDirect} className="w-full justify-center">
                    <Printer className="h-4 w-4" /> Print {isPvc ? 'PVC Card' : 'Stand'}
                  </Button>
                  <Button variant="secondary" onClick={handleDownload300Dpi} loading={isExporting300Dpi} className="w-full justify-center">
                    <Download className="h-4 w-4" /> Download 300 DPI
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => setIsMockup3DOpen(true)} className="w-full justify-center">
                    <Box className="h-4 w-4 text-brand-600" /> 3D Client Mockup
                  </Button>
                  <Button variant="secondary" onClick={() => setIsBulkPrintOpen(true)} className="w-full justify-center">
                    <Grid className="h-4 w-4 text-ink-700" /> A4 Sheet PDF
                  </Button>
                </div>

                <p className="text-center text-[10px] font-medium text-ink-400">
                  Mode: <strong className="uppercase">{colorMode}</strong> · Exact {widthMm} × {heightMm} mm physical scale
                </p>
              </div>
            </Panel>
          </div>
        </div>
      )}

      <Mockup3DPreviewModal
        open={isMockup3DOpen}
        onClose={() => setIsMockup3DOpen(false)}
        captureArtwork={() => captureCanvasPngDataUrl(3)}
        businessName={customBizName || businessData?.name || 'Business'}
        isPvc={isPvc}
      />

      <BulkPrintSheetModal
        open={isBulkPrintOpen}
        onClose={() => setIsBulkPrintOpen(false)}
        captureArtwork={() => captureCanvasPngDataUrl(4)}
        businessName={customBizName || businessData?.name || 'OutPresence'}
        isPvc={isPvc}
      />

      {/* Master AI Prompts Modal */}
      {isPromptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-ink-900">Master AI Print Prompts</h3>
                <p className="text-[11px] text-ink-500">Zero dead white space · Empty QR & Logo frames ready for digital overlay</p>
              </div>
              <button type="button" onClick={() => setIsPromptModalOpen(false)} className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-5 text-xs">
              {loadingPrompt ? (
                <div className="flex items-center justify-center gap-2 py-10 text-ink-500">
                  <Spinner /> Synthesizing prompts...
                </div>
              ) : promptsData ? (
                <>
                  {[
                    { key: 'dalle', title: 'DALL-E 3 / GPT-Image', val: promptsData.prompts?.dalle, canApply: true },
                    { key: 'mj', title: 'Midjourney v6.1', val: promptsData.prompts?.midjourney },
                    { key: 'imagen', title: 'Google Imagen 3', val: promptsData.prompts?.imagen },
                    { key: 'neg', title: 'Strict Negative Keywords', val: promptsData.prompts?.negative },
                  ].map((item) => (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-ink-900">{item.title}</span>
                        <div className="flex gap-1.5">
                          {item.canApply && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setCustomAiPrompt(item.val || '');
                                setIsPromptModalOpen(false);
                              }}
                            >
                              Use in Studio
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={async () => {
                              await navigator.clipboard.writeText(item.val || '').catch(() => { });
                              setCopiedKey(item.key);
                              setTimeout(() => setCopiedKey(''), 2000);
                            }}
                          >
                            {copiedKey === item.key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedKey === item.key ? 'Copied' : 'Copy'}
                          </Button>
                        </div>
                      </div>
                      <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap rounded-xl border border-ink-200 bg-ink-50 p-3 font-mono text-[11px] text-ink-700">
                        {item.val}
                      </pre>
                    </div>
                  ))}
                </>
              ) : (
                <p className="py-6 text-center text-ink-500">Could not generate prompt variants.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
