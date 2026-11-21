'use client';

import { useState } from 'react';
import { formatImageUrl } from '@/lib/client/imageUtils.js';

export const STAND_PATTERNS = [
  {
    id: 'pattern_01_royal_arch',
    number: 1,
    name: 'Royal Executive Arch',
    category: 'Luxury & Real Estate',
    accentColor: '#1E3A8A',
    secondaryColor: '#D97706',
    bgColor: '#FAF9F6',
    desc: 'Neoclassical arch header with gold foil accents, certification crest & velvet footer.',
  },
  {
    id: 'pattern_02_split_column',
    number: 2,
    name: 'Dual Column Corporate Split',
    category: 'Corporate & Services',
    accentColor: '#0F172A',
    secondaryColor: '#0284C7',
    bgColor: '#F8FAFC',
    desc: '40/60 vertical brand column with NFC tap wave & bold right-hand review hero.',
  },
  {
    id: 'pattern_03_hero_photo',
    number: 3,
    name: 'Hero Photography Showcase',
    category: 'Dining & Hospitality',
    accentColor: '#991B1B',
    secondaryColor: '#F59E0B',
    bgColor: '#FFFFFF',
    desc: 'Immersive top photo banner with curved mask, floating frosted pill & centered QR.',
  },
  {
    id: 'pattern_04_circular_spotlight',
    number: 4,
    name: 'Circular Spotlight Podium',
    category: 'Showroom & Retail',
    accentColor: '#4338CA',
    secondaryColor: '#06B6D4',
    bgColor: '#FDF4FF',
    desc: 'Radial tick spotlight framing the QR code with radial review badges.',
  },
  {
    id: 'pattern_05_nfc_tap_hybrid',
    number: 5,
    name: 'NFC Smart Tap + QR Fusion',
    category: 'Tech & Modern Retail',
    accentColor: '#047857',
    secondaryColor: '#10B981',
    bgColor: '#FFFFFF',
    desc: 'Visual smartphone contactless tap zone above high-contrast scannable QR matrix.',
  },
  {
    id: 'pattern_06_midnight_noir',
    number: 6,
    name: 'Midnight Noir & Champagne Gold',
    category: 'Premium Nightlife & Salon',
    accentColor: '#0B0F19',
    secondaryColor: '#D4AF37',
    bgColor: '#0B0F19',
    desc: 'Luxurious dark velvet card with illuminated white QR container & gold-leaf trim.',
  },
  {
    id: 'pattern_07_vibrant_sunset_wave',
    number: 7,
    name: 'Vibrant Sunset Fluid Wave',
    category: 'Creative & Boutique',
    accentColor: '#BE123C',
    secondaryColor: '#F59E0B',
    bgColor: '#FFFBEB',
    desc: 'Fluid dynamic wave framing the QR code with energetic gradient energy.',
  },
  {
    id: 'pattern_08_swiss_minimalist',
    number: 8,
    name: 'Swiss Editorial Minimalist',
    category: 'Law, Architecture & Medical',
    accentColor: '#18181B',
    secondaryColor: '#DC2626',
    bgColor: '#FFFFFF',
    desc: 'Strict grid system, ultra-crisp black-letter typography and minimal geometric divider lines.',
  },
  {
    id: 'pattern_09_stacked_deck',
    number: 9,
    name: 'Stacked Neumorphic Deck',
    category: 'Fintech & Modern Office',
    accentColor: '#2563EB',
    secondaryColor: '#38BDF8',
    bgColor: '#F1F5F9',
    desc: 'Multi-layer tactile card stack with soft shadows, pill indicators, and floating QR.',
  },
  {
    id: 'pattern_10_artisan_craft',
    number: 10,
    name: 'Artisan Craft & Bistro Stamp',
    category: 'Bakery, Cafe & Handmade',
    accentColor: '#78350F',
    secondaryColor: '#D97706',
    bgColor: '#FEF3C7',
    desc: 'Vintage postage-stamp border with hand-crafted wax seal Google badge.',
  },
  {
    id: 'pattern_11_cyber_hud',
    number: 11,
    name: 'Cyberpunk HUD / Digital Boarding Pass',
    category: 'Gaming, Tech & Auto',
    accentColor: '#06B6D4',
    secondaryColor: '#3B82F6',
    bgColor: '#0F172A',
    desc: 'Futuristic technical brackets, high-contrast typography, barcode & neon glow.',
  },
  {
    id: 'pattern_12_double_arch',
    number: 12,
    name: 'Double Arch Symmetry',
    category: 'Event Venue & Real Estate',
    accentColor: '#831843',
    secondaryColor: '#F472B6',
    bgColor: '#FFF1F2',
    desc: 'Symmetrical Roman arch gateway framing both brand crest and QR scan podium.',
  },
  {
    id: 'pattern_13_ribbon_award',
    number: 13,
    name: 'Gold Rosette Winner Ribbon',
    category: 'Hospitality & Awards',
    accentColor: '#B45309',
    secondaryColor: '#FDE047',
    bgColor: '#FFFDF5',
    desc: 'Top ribbon banner signifying #1 Rated Business on Google with laurel wreath.',
  },
  {
    id: 'pattern_14_clinic_wellness',
    number: 14,
    name: 'Clean Clinical Wellness',
    category: 'Dental, Clinic & Spa',
    accentColor: '#0F766E',
    secondaryColor: '#14B8A6',
    bgColor: '#F0FDFA',
    desc: 'Calming mint-cyan medical aesthetic with hygiene certification seal and rounded corners.',
  },
  {
    id: 'pattern_15_bold_retail',
    number: 15,
    name: 'Bold Commercial Retail',
    category: 'Electronics & Supermarket',
    accentColor: '#E11D48',
    secondaryColor: '#2563EB',
    bgColor: '#FFFFFF',
    desc: 'High-contrast promotional red ribbon banner designed for maximum checkout counter visibility.',
  },
  {
    id: 'pattern_16_smartphone_mockup',
    number: 16,
    name: 'Interactive Smartphone Frame',
    category: 'App, Tech & Agency',
    accentColor: '#1E40AF',
    secondaryColor: '#38BDF8',
    bgColor: '#F8FAFC',
    desc: 'Realistic front-facing smartphone mockup displaying live Google review UI with QR inside.',
  },
  {
    id: 'pattern_17_geometric_mosaic',
    number: 17,
    name: 'Bauhaus Geometric Mosaic',
    category: 'Creative & Gallery',
    accentColor: '#312E81',
    secondaryColor: '#F43F5E',
    bgColor: '#EEF2FF',
    desc: 'Contemporary abstract color-blocked compartments and rounded pill containers.',
  },
  {
    id: 'pattern_18_emerald_botanical',
    number: 18,
    name: 'Emerald Botanical Luxury',
    category: 'Eco Luxury & Resort',
    accentColor: '#064E3B',
    secondaryColor: '#D97706',
    bgColor: '#ECFDF5',
    desc: 'Rich forest green luxury with botanical corner flourishes and gold serif typography.',
  },
  {
    id: 'pattern_19_diamond_crest',
    number: 19,
    name: 'Geometric Diamond Crest',
    category: 'Haute Couture & Jewelry',
    accentColor: '#334155',
    secondaryColor: '#E2E8F0',
    bgColor: '#F8FAFC',
    desc: 'Central diamond motif with platinum filigree lines and ultra-delicate typography.',
  },
  {
    id: 'pattern_20_quad_matrix',
    number: 20,
    name: 'Balanced Quad Matrix',
    category: 'Universal Commercial',
    accentColor: '#1E293B',
    secondaryColor: '#3B82F6',
    bgColor: '#FFFFFF',
    desc: 'Precision 4-quadrant layout distributing brand, rating, call-to-action & QR evenly.',
  },
];

export function PatternLogo({
  logoUrl,
  name = 'Business',
  size = 'w-10 h-10',
  borderColor = 'border-slate-200',
  bgColor = 'bg-white',
  shape = 'rounded-full',
  accentColor = '#1E3A8A',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const formattedUrl = formatImageUrl(logoUrl, true);

  return (
    <div
      className={`${size} ${shape} border-2 ${borderColor} overflow-hidden ${bgColor} shadow-xs shrink-0 flex items-center justify-center p-0.5`}
    >
      {formattedUrl && !imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={formattedUrl}
          crossOrigin="anonymous"
          alt={name ? `${name} Logo` : 'Business Logo'}
          className="w-full h-full object-contain pointer-events-none block"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div
          className={`w-full h-full ${shape} flex items-center justify-center font-black text-xs text-white select-none`}
          style={{ background: accentColor }}
        >
          {(name || 'B').charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export function WhatsAppIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.32a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m-3.53 3.03c-.19 0-.41.07-.63.32-.22.25-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.29-.25-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.54.12-.16.25-.63.79-.77.95-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43s-.54-1.3-.74-1.78c-.2-.48-.4-.41-.55-.42l-.47-.01z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

export function PhoneCallIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export function MapPinIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

export function GoogleGLogo({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: `${size}px`, height: `${size}px` }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

export function NfcWaveIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10a12 12 0 0 1 16 0" />
      <path d="M7 13a8 8 0 0 1 10 0" />
      <path d="M10 16a4 4 0 0 1 4 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" />
    </svg>
  );
}

export function ScannableQrBox({ qrPngUrl, size = 112, cornerColor = '#0F172A', className = '' }) {
  return (
    <div
      className={`relative p-1.5 flex items-center justify-center bg-white rounded-xl shadow-xs border border-slate-200 shrink-0 ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <div className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-[2.5px] border-l-[2.5px] rounded-tl-sm pointer-events-none" style={{ borderColor: cornerColor }} />
      <div className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-[2.5px] border-r-[2.5px] rounded-tr-sm pointer-events-none" style={{ borderColor: cornerColor }} />
      <div className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-[2.5px] border-l-[2.5px] rounded-bl-sm pointer-events-none" style={{ borderColor: cornerColor }} />
      <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-[2.5px] border-r-[2.5px] rounded-br-sm pointer-events-none" style={{ borderColor: cornerColor }} />

      <div className="relative w-full h-full">
        {qrPngUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrPngUrl} alt="Google QR" className="w-full h-full object-contain pointer-events-none block" />
        ) : (
          <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
            QR Code
          </div>
        )}
        <div
          className="absolute inset-0 m-auto bg-white rounded-full p-0.5 shadow-xs border border-slate-200 flex items-center justify-center pointer-events-none"
          style={{ width: '20px', height: '20px' }}
        >
          <GoogleGLogo size={13} />
        </div>
      </div>
    </div>
  );
}

export function StepScanGuide({ variant = 'amber' }) {
  const configs = {
    amber: { text: 'text-amber-900', border: 'border-amber-100', numBg: 'bg-amber-600 text-white', arrow: 'text-amber-400' },
    blue: { text: 'text-blue-900', border: 'border-blue-100', numBg: 'bg-blue-600 text-white', arrow: 'text-blue-400' },
    dark: { text: 'text-amber-200', border: 'border-[#D4AF37]/30', numBg: 'bg-[#D4AF37] text-slate-950', arrow: 'text-[#D4AF37]/60' },
    rose: { text: 'text-rose-950', border: 'border-rose-100', numBg: 'bg-rose-600 text-white', arrow: 'text-rose-400' },
    emerald: { text: 'text-emerald-950', border: 'border-emerald-100', numBg: 'bg-emerald-700 text-white', arrow: 'text-emerald-400' },
    teal: { text: 'text-teal-950', border: 'border-teal-100', numBg: 'bg-teal-700 text-white', arrow: 'text-teal-400' },
    indigo: { text: 'text-indigo-950', border: 'border-indigo-100', numBg: 'bg-indigo-600 text-white', arrow: 'text-indigo-400' },
    slate: { text: 'text-slate-900', border: 'border-slate-200', numBg: 'bg-slate-800 text-white', arrow: 'text-slate-400' },
    mono: { text: 'text-zinc-950', border: 'border-zinc-300', numBg: 'bg-zinc-950 text-white', arrow: 'text-zinc-500' },
    cyan: { text: 'text-cyan-300', border: 'border-cyan-500/30', numBg: 'bg-cyan-400 text-slate-950', arrow: 'text-cyan-500' },
  };
  const c = configs[variant] || configs.blue;

  return (
    <div className={`flex items-center justify-between px-1 text-[8px] font-bold ${c.text} border-b ${c.border} pb-1 shrink-0 leading-tight`}>
      <span className="flex items-center gap-1">
        <span className={`w-3 h-3 rounded-full ${c.numBg} flex items-center justify-center text-[7px] font-black`}>1</span>
        <span>Open Camera</span>
      </span>
      <span className={c.arrow}>➜</span>
      <span className="flex items-center gap-1">
        <span className={`w-3 h-3 rounded-full ${c.numBg} flex items-center justify-center text-[7px] font-black`}>2</span>
        <span>Scan QR</span>
      </span>
      <span className={c.arrow}>➜</span>
      <span className="flex items-center gap-1">
        <span className={`w-3 h-3 rounded-full ${c.numBg} flex items-center justify-center text-[7px] font-black`}>3</span>
        <span>Rate 5 Stars ★</span>
      </span>
    </div>
  );
}

export function RichContactCard({
  address = 'Vaishali Nagar, Jaipur, Rajasthan',
  phone = '+91 98765 43210',
  hours = '11:00 AM - 11:00 PM',
  variant = 'light',
}) {
  const themes = {
    light: { card: 'bg-white border-slate-200 text-slate-800', locIcon: 'bg-blue-100 text-blue-700', phoneIcon: 'bg-emerald-100 text-emerald-700', divider: 'border-slate-100', subText: 'text-slate-600' },
    amber: { card: 'bg-white border-amber-200 text-slate-900', locIcon: 'bg-amber-100 text-amber-800', phoneIcon: 'bg-emerald-100 text-emerald-800', divider: 'border-slate-100', subText: 'text-slate-600' },
    blue: { card: 'bg-white border-blue-200 text-slate-900', locIcon: 'bg-blue-100 text-blue-700', phoneIcon: 'bg-emerald-100 text-emerald-700', divider: 'border-slate-100', subText: 'text-slate-600' },
    rose: { card: 'bg-white border-rose-200 text-slate-900', locIcon: 'bg-rose-100 text-rose-700', phoneIcon: 'bg-emerald-100 text-emerald-700', divider: 'border-slate-100', subText: 'text-slate-600' },
    emerald: { card: 'bg-white border-emerald-200 text-slate-900', locIcon: 'bg-emerald-100 text-emerald-800', phoneIcon: 'bg-teal-100 text-teal-800', divider: 'border-slate-100', subText: 'text-slate-600' },
    teal: { card: 'bg-white border-teal-200 text-teal-950', locIcon: 'bg-teal-100 text-teal-800', phoneIcon: 'bg-emerald-100 text-emerald-700', divider: 'border-teal-50', subText: 'text-teal-700' },
    indigo: { card: 'bg-white border-indigo-200 text-slate-900', locIcon: 'bg-indigo-100 text-indigo-700', phoneIcon: 'bg-emerald-100 text-emerald-700', divider: 'border-slate-100', subText: 'text-slate-600' },
    slate: { card: 'bg-white border-slate-300 text-slate-900', locIcon: 'bg-slate-100 text-slate-800', phoneIcon: 'bg-slate-100 text-slate-800', divider: 'border-slate-100', subText: 'text-slate-600' },
    dark: { card: 'bg-slate-900/95 border-[#D4AF37]/40 text-slate-100', locIcon: 'bg-[#D4AF37]/20 text-[#D4AF37]', phoneIcon: 'bg-emerald-500/20 text-emerald-400', divider: 'border-slate-800', subText: 'text-slate-400' },
    cyan: { card: 'bg-slate-900/90 border-cyan-500/40 text-cyan-200', locIcon: 'bg-cyan-950 text-cyan-400 border border-cyan-500/30', phoneIcon: 'bg-cyan-950 text-cyan-400 border border-cyan-500/30', divider: 'border-cyan-950', subText: 'text-cyan-400/80' },
    mono: { card: 'bg-white border-2 border-zinc-950 text-zinc-950', locIcon: 'bg-zinc-100 text-zinc-950', phoneIcon: 'bg-zinc-100 text-zinc-950', divider: 'border-zinc-200', subText: 'text-zinc-600' },
  };
  const t = themes[variant] || themes.light;

  return (
    <div className={`p-2 rounded-xl border shadow-xs shrink-0 space-y-1 ${t.card}`}>
      <div className="flex items-center gap-1.5 text-[9.5px] font-bold leading-tight">
        <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${t.locIcon}`}>
          <MapPinIcon className="w-2.5 h-2.5" />
        </div>
        <span className="leading-tight break-words">{address}</span>
      </div>
      <div className={`grid grid-cols-2 gap-2 pt-0.5 border-t text-[8.5px] font-bold ${t.divider}`}>
        <div className="flex items-center gap-1.5">
          <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${t.phoneIcon}`}>
            <PhoneCallIcon className="w-2 h-2" />
          </div>
          <span className="leading-tight">{phone}</span>
        </div>
        <div className={`flex items-center gap-1 ${t.subText}`}>
          <span className="text-[9px]">🕒</span>
          <span className="leading-tight">{hours}</span>
        </div>
      </div>
    </div>
  );
}

export function TrustMottoStrip({
  text = '⭐ Your 5-Star Feedback Helps Our Business Grow! Thank You! ⭐',
  variant = 'amber',
}) {
  const themes = {
    amber: 'bg-amber-600/10 text-amber-950 border-amber-600/20',
    blue: 'bg-blue-50 text-blue-950 border-blue-200',
    dark: 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40',
    rose: 'bg-rose-50 text-rose-950 border-rose-200',
    emerald: 'bg-emerald-50 text-emerald-950 border-emerald-200',
    teal: 'bg-teal-50 text-teal-950 border-teal-200',
    indigo: 'bg-indigo-50 text-indigo-950 border-indigo-200',
    slate: 'bg-slate-100 text-slate-800 border-slate-200',
    mono: 'bg-zinc-100 text-zinc-950 border border-zinc-950',
    cyan: 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40',
  };

  return (
    <div className={`py-1 px-2 rounded-md text-center shrink-0 border text-[8.5px] font-extrabold tracking-wide leading-tight ${themes[variant] || themes.amber}`}>
      <p className="leading-tight">{text}</p>
    </div>
  );
}

export function StandardSocialDock({
  accentColor = '#0F172A',
  variant = 'solid',
  poweredBy = 'OutPresence',
}) {
  return (
    <div
      className={`relative -mx-2.5 -mb-0 pt-2 pb-1.5 px-2.5 shrink-0 ${
        variant === 'dark'
          ? 'bg-[#0B0F19] text-white border-t border-slate-800'
          : variant === 'glass'
          ? 'bg-slate-900/95 backdrop-blur-md text-white'
          : 'text-white'
      }`}
      style={variant === 'solid' ? { background: accentColor } : {}}
    >
      <div className="grid grid-cols-4 gap-1.5 text-center mb-0.5">
        <div className="flex flex-col items-center gap-0.5">
          <div className="w-6 h-6 rounded-md bg-[#25D366] text-white flex items-center justify-center shadow-xs">
            <WhatsAppIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[8px] font-extrabold tracking-tight opacity-95">WhatsApp</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-xs">
            <InstagramIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[8px] font-extrabold tracking-tight opacity-95">Instagram</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <div className="w-6 h-6 rounded-md bg-[#10B981] text-white flex items-center justify-center shadow-xs">
            <PhoneCallIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[8px] font-extrabold tracking-tight opacity-95">Call Us</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <div className="w-6 h-6 rounded-md bg-[#EA4335] text-white flex items-center justify-center shadow-xs">
            <MapPinIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[8px] font-extrabold tracking-tight opacity-95">Directions</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 text-[7.5px] opacity-85 pt-0.5 border-t border-white/20">
        <span>Powered by</span>
        <strong className="font-extrabold tracking-wider">{poweredBy}</strong>
      </div>
    </div>
  );
}

export function StandPatternRenderer({ patternId = 'pattern_01_royal_arch', data = {} }) {
  const {
    name = 'Ghar Jameen Real Estate, Jaipur',
    tagline = 'YOUR TRUSTED CHANNEL PARTNER FOR PRIME PROPERTIES',
    quote = 'Live In Luxury ♡',
    highlights = 'PRIME RESIDENCES | VERIFIED TITLES | LUXURY LIVING',
    address = 'Vaishali Nagar, Jaipur, Rajasthan',
    phone = '+91 98765 43210',
    hours = '11:00 AM - 11:00 PM',
    accentColor = '#1E3A8A',
    logoUrl = '',
    qrPngUrl = '',
  } = data;

  const currentPattern = STAND_PATTERNS.find((p) => p.id === patternId) || STAND_PATTERNS[0];
  const effectiveAccent = accentColor || currentPattern.accentColor;

  switch (patternId) {
    case 'pattern_01_royal_arch':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-gradient-to-b from-amber-50/50 via-white to-slate-50 justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b-2 border-amber-600/30 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" borderColor="border-amber-500" accentColor={effectiveAccent} />
                <div className="min-w-0">
                  <h2 className="text-[13px] font-black uppercase tracking-tight text-slate-900 leading-tight py-0.5">{name}</h2>
                  <p className="text-[8.5px] font-extrabold uppercase tracking-wide text-amber-800 leading-tight">{tagline}</p>
                </div>
              </div>
              {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-amber-700 shrink-0 leading-none">{quote}</span>}
            </div>
          </div>

          <div className="py-0.5 px-2 bg-amber-600/10 rounded-md border border-amber-500/30 text-center shrink-0">
            <span className="text-[8.5px] font-black tracking-widest text-amber-950 uppercase leading-tight">{highlights}</span>
          </div>

          <div className="shrink-0 p-2 bg-white rounded-xl border-2 border-amber-300 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="amber" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="flex flex-col items-center text-center flex-1 space-y-0.5">
                <div className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center border border-amber-200"><GoogleGLogo size={15} /></div>
                <span className="text-[10px] font-black uppercase text-slate-900 tracking-wider">REVIEW US ON</span>
                <span className="text-[18px] font-black tracking-tight leading-none text-slate-900">
                  <span className="text-[#4285F4]">G</span><span className="text-[#EA4335]">o</span><span className="text-[#FBBC05]">o</span><span className="text-[#4285F4]">g</span><span className="text-[#34A853]">l</span><span className="text-[#EA4335]">e</span>
                </span>
                <div className="text-[13px] text-[#FBBC05] leading-none pt-0.5">★★★★★</div>
                <span className="text-[8px] font-black text-slate-700 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">Official 5.0 Star Verified</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#D97706" />
            </div>
            <div className="pt-1 border-t border-amber-100 flex items-center justify-between text-[7.5px] text-amber-900 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-amber-700">No App Needed</span>
            </div>
          </div>

          <RichContactCard address={address} phone={phone} hours={hours} variant="amber" />
          <TrustMottoStrip text="⭐ Your 5-Star Feedback Helps Our Business Grow! Thank You! ⭐" variant="amber" />
          <StandardSocialDock accentColor={effectiveAccent} />
        </div>
      );

    case 'pattern_02_split_column':
      return (
        <div className="relative z-10 flex flex-col h-full bg-white overflow-hidden">
          <div className="flex-1 flex overflow-hidden">
            <div className="w-[40%] bg-slate-900 text-white p-2.5 flex flex-col justify-between border-r-2 border-blue-500">
              <div className="space-y-1">
                <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-blue-400" accentColor="#0284C7" />
                <h2 className="text-[12px] font-black uppercase text-center text-white tracking-tight leading-snug py-0.5">{name}</h2>
                <div className="h-0.5 w-6 bg-blue-500 mx-auto" />
                <p className="text-[7.5px] text-slate-300 text-center uppercase tracking-wider font-semibold leading-tight">{tagline}</p>
              </div>
              <div className="p-1.5 bg-slate-800 rounded-lg border border-blue-500/40 text-center space-y-0.5">
                <NfcWaveIcon className="w-3.5 h-3.5 text-blue-400 mx-auto animate-pulse" />
                <span className="text-[8.5px] font-black text-blue-300 block uppercase tracking-wider">Tap / Scan</span>
                <span className="text-[7px] text-slate-400 block font-medium">NFC Active</span>
              </div>
              <div className="space-y-0.5 text-[8px] text-slate-200">
                <div className="flex items-center gap-1"><MapPinIcon className="w-3 h-3 text-blue-400 shrink-0" /><span className="leading-tight truncate">{address}</span></div>
                <div className="flex items-center gap-1"><PhoneCallIcon className="w-3 h-3 text-blue-400 shrink-0" /><span className="leading-tight">{phone}</span></div>
                <div className="text-[7.5px] text-slate-400 leading-tight">🕒 {hours}</div>
              </div>
              <div className="py-0.5 px-1 bg-blue-950/80 rounded border border-blue-500/30 text-center text-[7px] font-bold text-blue-300">★ Verified Partner</div>
            </div>
            <div className="flex-1 p-2.5 flex flex-col justify-between items-center text-center bg-gradient-to-b from-blue-50/50 via-white to-slate-50">
              <div className="space-y-0.5 w-full shrink-0">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 text-[8.5px] font-extrabold"><GoogleGLogo size={12} /><span>Google Verified</span></div>
                <h3 className="text-[12.5px] font-black uppercase text-slate-900 tracking-tight leading-snug py-0.5">Leave a 5-Star Review</h3>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
              </div>
              <StepScanGuide variant="blue" />
              <div className="py-0.5 flex items-center justify-center"><ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#0284C7" /></div>
              <div className="w-full space-y-1 shrink-0">
                <div className="p-1.5 bg-slate-100 rounded-lg border border-slate-200 w-full text-center">
                  <span className="text-[9px] font-black text-slate-900 block leading-tight">Point Camera to Rate Us</span>
                  <span className="text-[7.5px] text-slate-600 font-medium leading-tight">⚡ Takes under 15 seconds</span>
                </div>
                <div className="py-0.5 px-1 bg-blue-50 rounded text-center text-[7.5px] font-bold text-blue-950 border border-blue-200">⭐ Your Feedback Fuels Our Growth ⭐</div>
              </div>
            </div>
          </div>
          <StandardSocialDock accentColor="#0F172A" />
        </div>
      );

    case 'pattern_03_hero_photo':
      return (
        <div className="relative z-10 flex flex-col h-full bg-white overflow-hidden">
          <div className="relative h-[28%] w-full bg-slate-900 overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/stands/ghar_jameen_stand.jpg"
              alt="Hero Preview"
              className="w-full h-full object-cover opacity-80"
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=85';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex flex-col justify-between p-2.5 text-white">
              <div className="flex items-center justify-between">
                <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" borderColor="border-white/80" accentColor="#991B1B" />
                <span className="font-['Caveat',cursive] text-base font-bold text-amber-300">{quote}</span>
              </div>
              <div>
                <h2 className="text-[13px] font-black uppercase tracking-tight text-white leading-tight py-0.5">{name}</h2>
                <p className="text-[8px] font-bold text-slate-200 uppercase tracking-wider leading-tight">{highlights}</p>
              </div>
            </div>
          </div>
          <div className="p-2.5 pb-0 flex-1 flex flex-col justify-between">
            <div className="shrink-0 p-2 bg-rose-50/50 rounded-xl border-2 border-rose-200 flex flex-col space-y-1.5">
              <StepScanGuide variant="rose" />
              <div className="flex items-center justify-between gap-2 py-0.5">
                <div className="text-center flex-1 space-y-0.5">
                  <span className="font-['Caveat',cursive] text-[17px] font-bold text-rose-600 block -rotate-3 leading-none">Scan to Review</span>
                  <span className="text-[12px] font-black uppercase text-slate-900 block mt-0.5">ON GOOGLE</span>
                  <div className="text-[13px] text-[#FBBC05] leading-none mt-0.5">★★★★★</div>
                  <span className="text-[8px] text-slate-600 font-bold block">1-Tap Verified Form</span>
                </div>
                <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#E11D48" />
              </div>
              <div className="pt-0.5 border-t border-rose-100 flex items-center justify-between text-[7.5px] text-rose-950 font-semibold px-1 leading-tight shrink-0">
                <span>⚡ Fast 10-Second Review</span>
                <span className="text-rose-700">No App Needed</span>
              </div>
            </div>
            <RichContactCard address={address} phone={phone} hours={hours} variant="rose" />
            <TrustMottoStrip text="🌱 Your Reviews Help Us Grow & Serve You Better! Thank You!" variant="rose" />
            <StandardSocialDock accentColor="#991B1B" />
          </div>
        </div>
      );

    case 'pattern_04_circular_spotlight':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-radial from-indigo-50/70 via-white to-purple-50/40 justify-between overflow-hidden">
          <div className="flex items-center justify-between gap-2 pt-0.5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" borderColor="border-indigo-500" accentColor="#4338CA" />
              <div className="min-w-0">
                <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-extrabold text-indigo-700 uppercase tracking-wide leading-tight">{tagline}</p>
              </div>
            </div>
            {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-indigo-600 shrink-0">{quote}</span>}
          </div>
          <div className="py-0.5 px-2 bg-indigo-50 rounded-md border border-indigo-200 text-center shrink-0">
            <span className="text-[8.5px] font-black text-indigo-950 uppercase tracking-wider leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2.5 bg-white rounded-xl border-2 border-indigo-300 shadow-xs flex flex-col items-center text-center space-y-1.5">
            <StepScanGuide variant="indigo" />
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-100 rounded-full text-indigo-900 text-[8.5px] font-black uppercase shrink-0"><GoogleGLogo size={12} /><span>OFFICIAL 5-STAR REVIEW PODIUM</span></div>
            <div className="py-0.5 flex items-center justify-center"><ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#4338CA" /></div>
            <div className="shrink-0 space-y-0.5">
              <div className="text-[13px] text-[#FBBC05] leading-none mb-0.5">★★★★★</div>
              <span className="text-[9px] font-black text-slate-900 uppercase block">Scan with any Smartphone Camera</span>
              <span className="text-[7.5px] text-slate-500 font-medium block leading-tight">⚡ Instant 10-Second Google Direct Review</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="indigo" />
          <TrustMottoStrip text="⭐ Your 5-Star Feedback Empowers Our Team! Thank You! ⭐" variant="indigo" />
          <StandardSocialDock accentColor="#4338CA" />
        </div>
      );

    case 'pattern_05_nfc_tap_hybrid':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-white justify-between overflow-hidden">
          <div className="flex items-center justify-between gap-2 pt-0.5 border-b border-emerald-200 pb-1 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-emerald-600" bgColor="bg-emerald-50" accentColor="#047857" />
              <div className="min-w-0">
                <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-bold text-emerald-800 uppercase tracking-wide leading-tight">{tagline}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[8.5px] font-black text-emerald-800 uppercase block leading-tight">SMART STAND</span>
              <span className="text-[7px] text-slate-500 font-bold block leading-tight">NFC + QR DUAL</span>
            </div>
          </div>
          <div className="p-1.5 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 rounded-xl border border-emerald-300 text-center flex items-center justify-between gap-2 shrink-0">
            <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0"><NfcWaveIcon className="w-3.5 h-3.5 animate-pulse text-white" /></div>
            <div className="text-left flex-1 min-w-0">
              <span className="text-[9px] font-black uppercase text-emerald-950 block leading-tight">TAP PHONE ON STAND</span>
              <span className="text-[7.5px] text-emerald-800 font-medium block leading-tight">Instant Google Review form opens via contactless NFC</span>
            </div>
            <span className="px-1.5 py-0.5 bg-white text-emerald-800 border border-emerald-300 rounded font-black text-[8px] shrink-0">NFC TAP</span>
          </div>
          <div className="shrink-0 p-2 bg-slate-50 rounded-xl border border-slate-200 flex flex-col space-y-1.5">
            <StepScanGuide variant="emerald" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="space-y-0.5 flex-1 text-center">
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[8px] font-bold text-slate-700"><span>OR SCAN CAMERA</span></div>
                <h3 className="text-[12.5px] font-black uppercase text-slate-900 leading-tight py-0.5">Rate Us on Google</h3>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-600 font-bold block">Verified 5.0 Star Rating</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#047857" />
            </div>
            <div className="pt-0.5 border-t border-emerald-100 flex items-center justify-between text-[7.5px] text-emerald-900 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-emerald-700">Contactless & Direct</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="emerald" />
          <TrustMottoStrip text="🌱 Help Our Local Business Thrive With A 5-Star Review! 🌱" variant="emerald" />
          <StandardSocialDock accentColor="#047857" />
        </div>
      );

    case 'pattern_06_midnight_noir':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-[#0B0F19] text-white justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b border-[#D4AF37]/40 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" borderColor="border-[#D4AF37]" bgColor="bg-slate-900" accentColor="#D4AF37" />
                <div className="min-w-0">
                  <h2 className="text-[13px] font-black uppercase tracking-tight text-[#D4AF37] leading-tight py-0.5">{name}</h2>
                  <p className="text-[8.5px] font-bold uppercase tracking-wider text-slate-300 leading-tight">{tagline}</p>
                </div>
              </div>
              {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-[#F59E0B] shrink-0">{quote}</span>}
            </div>
          </div>
          <div className="py-0.5 px-2 bg-[#D4AF37]/10 rounded-md border border-[#D4AF37]/30 text-center shrink-0">
            <span className="text-[8.5px] font-black tracking-widest text-[#D4AF37] uppercase leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-slate-900 rounded-xl border border-[#D4AF37]/60 shadow-md flex flex-col space-y-1.5">
            <StepScanGuide variant="dark" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="font-['Caveat',cursive] text-[16px] text-[#D4AF37] font-bold block leading-none">Live In Luxury ♡</span>
                <span className="text-[11px] font-black uppercase tracking-wider text-white block leading-tight py-0.5">RATE ON GOOGLE</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-300 font-bold block uppercase tracking-wider">5.0 Stars Verified</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#D4AF37" />
            </div>
            <div className="pt-0.5 border-t border-[#D4AF37]/30 flex items-center justify-between text-[7.5px] text-amber-200 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-[#D4AF37]">Official Google Direct Review</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="dark" />
          <TrustMottoStrip text="⭐ Your 5-Star Feedback Helps Our Business Grow! Thank You! ⭐" variant="dark" />
          <StandardSocialDock variant="dark" accentColor="#D4AF37" />
        </div>
      );

    case 'pattern_07_vibrant_sunset_wave':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-gradient-to-br from-rose-50 via-amber-50/50 to-purple-50 justify-between overflow-hidden">
          <div className="flex items-center justify-between gap-2 pt-0.5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-rose-400" accentColor="#BE123C" />
              <div className="min-w-0">
                <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-bold text-rose-700 uppercase tracking-wide leading-tight">{tagline}</p>
              </div>
            </div>
            {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-purple-700 shrink-0">{quote}</span>}
          </div>
          <div className="py-0.5 px-2 bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-purple-500/10 rounded-md border border-rose-300 text-center shrink-0">
            <span className="text-[8.5px] font-black text-rose-950 uppercase tracking-wide leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white/95 rounded-xl border-2 border-rose-300 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="rose" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <div className="w-7 h-7 rounded-full bg-rose-50 mx-auto flex items-center justify-center border border-rose-200"><GoogleGLogo size={14} /></div>
                <span className="text-[11px] font-black uppercase text-slate-900 block leading-tight py-0.5">Review Us on Google</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-500 font-bold block">100% Genuine Reviews</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#E11D48" />
            </div>
            <div className="pt-0.5 border-t border-rose-100 flex items-center justify-between text-[7.5px] text-rose-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-rose-700">Scan Camera Instantly</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="rose" />
          <TrustMottoStrip text="💖 Thank You For Supporting Our Small Business With 5 Stars! 💖" variant="rose" />
          <StandardSocialDock accentColor="#E11D48" />
        </div>
      );

    case 'pattern_08_swiss_minimalist':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-white text-zinc-900 border-2 border-zinc-950 justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b border-zinc-950 shrink-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[8.5px] font-black tracking-widest uppercase">EST. 2024</span>
              <span className="text-[8.5px] font-black tracking-widest uppercase text-red-600">VERIFIED / 5.0</span>
            </div>
            <div className="flex items-center gap-2">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" shape="rounded-md" borderColor="border-zinc-950" accentColor="#18181B" />
              <div className="min-w-0 flex-1">
                <h2 className="text-[13px] font-black uppercase tracking-tight text-zinc-950 leading-tight py-0.5">{name}</h2>
                <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-600 leading-tight">{tagline}</p>
              </div>
            </div>
          </div>
          <div className="py-0.5 px-2 border-y border-zinc-300 text-center text-[8.5px] uppercase tracking-widest font-black text-zinc-800 shrink-0 leading-tight">{highlights}</div>
          <div className="shrink-0 p-2 bg-zinc-50 border border-zinc-950 flex flex-col space-y-1.5">
            <StepScanGuide variant="mono" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="space-y-0.5 flex-1">
                <span className="text-[12px] font-black uppercase text-zinc-950 block leading-tight py-0.5">GOOGLE REVIEWS</span>
                <div className="text-[13px] text-zinc-950 leading-none">★★★★★</div>
                <span className="text-[8px] font-bold text-zinc-700 block leading-tight">Point camera to rate our services instantly.</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#18181B" />
            </div>
            <div className="pt-0.5 border-t border-zinc-300 flex items-center justify-between text-[7.5px] font-bold text-zinc-800 px-1 leading-tight shrink-0">
              <span>[ FAST 10-SECOND REVIEW ]</span>
              <span>NO APP REQUIRED</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="mono" />
          <TrustMottoStrip text="★ YOUR 5-STAR REVIEW FUELS OUR DEDICATION TO EXCELLENCE ★" variant="mono" />
          <StandardSocialDock variant="dark" accentColor="#18181B" />
        </div>
      );

    case 'pattern_09_stacked_deck':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-slate-100 justify-between overflow-hidden">
          <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-200/90 flex items-center gap-2 shrink-0">
            <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-blue-400" accentColor="#2563EB" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
              <span className="text-[8.5px] font-extrabold text-blue-700 uppercase block leading-tight">{highlights}</span>
            </div>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl shadow-xs border border-slate-200 flex flex-col space-y-1.5">
            <StepScanGuide variant="blue" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="font-['Caveat',cursive] text-[17px] text-blue-600 font-bold block leading-none">{quote || 'Live In Luxury ♡'}</span>
                <span className="text-[12px] font-black uppercase text-slate-900 block leading-tight py-0.5">5-STAR REVIEW</span>
                <div className="text-[13px] text-[#FBBC05] leading-none pt-0.5">★★★★★</div>
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-800 rounded text-[8px] font-extrabold"><GoogleGLogo size={12} /><span>Google Verified</span></div>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#2563EB" />
            </div>
            <div className="text-center text-[7.5px] text-slate-500 font-semibold pt-0.5 border-t border-slate-100 leading-tight shrink-0">⚡ Instant 1-tap review • Takes less than 15 seconds</div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="blue" />
          <TrustMottoStrip text="🌱 Your Feedback Keeps Our Local Business Growing! Thank You! 🌱" variant="blue" />
          <StandardSocialDock accentColor="#2563EB" />
        </div>
      );

    case 'pattern_10_artisan_craft':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-[#FEF3C7] text-amber-950 border-2 border-amber-900/30 justify-between overflow-hidden">
          <div className="text-center space-y-0.5 pt-0.5 border-b border-dashed border-amber-900/30 pb-1 shrink-0">
            <div className="flex items-center justify-center gap-2">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" shape="rounded-full" borderColor="border-amber-900/40" bgColor="bg-amber-50" accentColor="#78350F" />
              <div className="text-left">
                <span className="text-[8px] font-black tracking-widest uppercase text-amber-800 block leading-tight">★ HANDCRAFTED QUALITY ★</span>
                <h2 className="text-[13px] font-black uppercase tracking-tight text-amber-950 leading-tight py-0.5">{name}</h2>
              </div>
            </div>
            <p className="text-[8.5px] font-bold text-amber-800 uppercase tracking-wide leading-tight">{tagline}</p>
          </div>
          <div className="py-0.5 px-2 bg-amber-900/10 rounded text-center shrink-0">
            <span className="text-[8.5px] font-black tracking-widest uppercase text-amber-950 leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-amber-100/90 rounded-xl border border-amber-900/30 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="amber" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="font-['Caveat',cursive] text-[17px] font-bold text-amber-900 block leading-none">{quote || 'Artisan Excellence'}</span>
                <span className="text-[11px] font-black uppercase text-amber-950 block leading-tight py-0.5">RATE OUR CRAFT</span>
                <div className="text-[13px] text-amber-600 leading-none">★★★★★</div>
                <span className="text-[8px] font-bold text-amber-800 block">Google Verified</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#78350F" />
            </div>
            <div className="pt-0.5 border-t border-amber-900/20 flex items-center justify-between text-[7.5px] text-amber-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Handcrafted Quality</span>
              <span>10-Second Google Review</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="amber" />
          <TrustMottoStrip text="★ Handcrafted With Passion • Your 5-Star Review Means The World ★" variant="amber" />
          <StandardSocialDock accentColor="#78350F" />
        </div>
      );

    case 'pattern_11_cyber_hud':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-[#0F172A] text-cyan-400 border-2 border-cyan-500/60 shadow-lg justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b border-cyan-500/40 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-cyan-400" bgColor="bg-slate-900" accentColor="#06B6D4" />
              <div className="min-w-0">
                <span className="text-[8px] text-cyan-500 tracking-widest uppercase font-bold block leading-tight">SYS.VERIFIED // 2024</span>
                <h2 className="text-[13px] font-black uppercase text-white tracking-wide leading-tight py-0.5">{name}</h2>
                <span className="text-[8.5px] text-cyan-300 font-semibold block leading-tight">{tagline}</span>
              </div>
            </div>
            <div className="px-1.5 py-0.5 rounded border border-cyan-400 bg-cyan-950/60 text-[8px] font-black text-cyan-300 shrink-0">VERIFIED</div>
          </div>
          <div className="py-0.5 px-2 bg-cyan-950/70 border border-cyan-500/30 text-center text-[8.5px] font-bold text-cyan-300 uppercase tracking-widest shrink-0 leading-tight">{highlights}</div>
          <div className="shrink-0 p-2 bg-slate-900/90 rounded-xl border border-cyan-400 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="cyan" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="space-y-0.5 flex-1 text-center">
                <span className="text-[11px] font-black text-cyan-300 uppercase tracking-wider block leading-tight py-0.5">[ SCAN TO REVIEW ]</span>
                <div className="text-[13px] text-yellow-400 leading-none">★★★★★</div>
                <span className="text-[8px] text-cyan-400 block font-bold">5.0 GOOGLE PROTOCOL</span>
                <span className="text-[7px] text-slate-300 block">Instant Camera Handshake</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#06B6D4" />
            </div>
            <div className="pt-0.5 border-t border-cyan-500/30 flex items-center justify-between text-[7.5px] text-cyan-300 font-bold px-1 leading-tight shrink-0">
              <span>[ FAST 10-SEC REVIEW ]</span>
              <span>NO APP NEEDED</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="cyan" />
          <TrustMottoStrip text="[ SYSTEM PROTOCOL: 5-STAR REVIEWS DIRECTLY SUPPORT OUR TEAM ]" variant="cyan" />
          <StandardSocialDock variant="dark" accentColor="#06B6D4" />
        </div>
      );

    case 'pattern_012_double_arch':
    case 'pattern_12_double_arch':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-gradient-to-b from-rose-50/50 via-white to-rose-50/30 border border-rose-900/20 justify-between overflow-hidden">
          <div className="p-2 rounded-t-[28px] rounded-b-xl bg-gradient-to-b from-rose-900 to-rose-950 text-white text-center space-y-0.5 shrink-0 shadow-xs">
            <div className="mx-auto flex justify-center"><PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" borderColor="border-white" accentColor="#831843" /></div>
            <h2 className="text-[13px] font-black uppercase tracking-tight text-white leading-tight py-0.5">{name}</h2>
            <p className="text-[8px] font-bold uppercase tracking-wider text-rose-200 leading-tight">{tagline}</p>
          </div>
          <div className="py-0.5 px-2 bg-rose-100/60 rounded border border-rose-200 text-center shrink-0">
            <span className="text-[8.5px] font-black uppercase tracking-wider text-rose-950 leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl border border-rose-300 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="rose" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="font-['Caveat',cursive] text-[17px] font-bold text-rose-800 block leading-none">{quote || 'Pure Elegance'}</span>
                <span className="text-[11px] font-black uppercase text-slate-900 block leading-tight py-0.5">RATE ON GOOGLE</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-500 font-bold block">5.0 Star Verified</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#831843" />
            </div>
            <div className="pt-0.5 border-t border-rose-100 flex items-center justify-between text-[7.5px] text-rose-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-rose-700">Official 5-Star Verification</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="rose" />
          <TrustMottoStrip text="⭐ Exceeding Your Expectations • Thank You For Your 5 Stars! ⭐" variant="rose" />
          <StandardSocialDock accentColor="#831843" />
        </div>
      );

    case 'pattern_13_ribbon_award':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-gradient-to-b from-yellow-50 via-white to-slate-50 justify-between overflow-hidden">
          <div className="p-1.5 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 rounded-xl text-white text-center shadow-xs shrink-0 space-y-0.5">
            <span className="text-[8px] font-black tracking-widest uppercase block leading-tight">🏆 TOP RATED BUSINESS AWARD 🏆</span>
            <div className="flex items-center justify-center gap-2">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" borderColor="border-yellow-200" accentColor="#B45309" />
              <div className="text-left min-w-0">
                <h2 className="text-[13px] font-black uppercase tracking-tight text-white leading-tight py-0.5">{name}</h2>
                <p className="text-[8px] font-bold uppercase text-amber-100 tracking-wider leading-tight">{tagline}</p>
              </div>
            </div>
          </div>
          <div className="py-0.5 px-2 bg-amber-100 rounded text-center border border-amber-300 shrink-0">
            <span className="text-[8.5px] font-black text-amber-950 uppercase tracking-wider leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl border border-yellow-400 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="amber" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="font-['Caveat',cursive] text-[17px] font-bold text-amber-700 block leading-none">{quote || 'Thank You!'}</span>
                <span className="text-[11px] font-black uppercase text-slate-900 block leading-tight py-0.5">RATE OUR SERVICE</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-600 font-bold block">Official Google Reviews</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#EAB308" />
            </div>
            <div className="pt-0.5 border-t border-amber-100 flex items-center justify-between text-[7.5px] text-amber-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ 1-Tap Google Review</span>
              <span className="text-amber-700">Takes Under 15 Seconds</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="amber" />
          <TrustMottoStrip text="🏆 Rated 5.0 On Google By Cherished Customers Like You! 🏆" variant="amber" />
          <StandardSocialDock accentColor="#1E1B4B" />
        </div>
      );

    case 'pattern_14_clinic_wellness':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-[#F0FDFA] text-teal-950 justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b border-teal-500/30 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" shape="rounded-lg" borderColor="border-teal-500" bgColor="bg-teal-50" accentColor="#0F766E" />
              <div className="min-w-0">
                <h2 className="text-[13px] font-black uppercase text-teal-950 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-bold text-teal-700 uppercase tracking-wide leading-tight">{tagline}</p>
              </div>
            </div>
            <div className="px-1.5 py-0.5 bg-teal-100 text-teal-900 rounded border border-teal-300 text-[7.5px] font-black uppercase shrink-0">CERTIFIED</div>
          </div>
          <div className="py-0.5 px-2 bg-teal-100/60 rounded text-center border border-teal-200 shrink-0">
            <span className="text-[8.5px] font-black text-teal-950 uppercase tracking-wider leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl border border-teal-400 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="teal" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <div className="w-7 h-7 rounded-full bg-teal-50 mx-auto flex items-center justify-center border border-teal-200"><GoogleGLogo size={14} /></div>
                <span className="text-[11px] font-black uppercase text-teal-950 block leading-tight py-0.5">PATIENT FEEDBACK</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-teal-800 font-bold block">Verified Google Clinic</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#0F766E" />
            </div>
            <div className="pt-0.5 border-t border-teal-100 flex items-center justify-between text-[7.5px] text-teal-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Instant Patient Feedback</span>
              <span className="text-teal-700">Thank You For Trusting Us</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="teal" />
          <TrustMottoStrip text="🌿 Dedicated To Your Care • Thank You For Your 5-Star Feedback! 🌿" variant="teal" />
          <StandardSocialDock accentColor="#0F766E" />
        </div>
      );

    case 'pattern_15_bold_retail':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-white justify-between overflow-hidden">
          <div className="p-2 bg-rose-600 rounded-xl text-white text-center shadow-xs shrink-0">
            <div className="flex items-center justify-center gap-2 mb-0.5">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" borderColor="border-white" accentColor="#BE123C" />
              <div className="text-left min-w-0">
                <h2 className="text-[13px] font-black uppercase tracking-tight text-white leading-tight py-0.5">{name}</h2>
                <p className="text-[8px] font-bold uppercase tracking-wider text-rose-100 leading-tight">{tagline}</p>
              </div>
            </div>
          </div>
          <div className="py-0.5 px-2 bg-rose-50 rounded border border-rose-200 text-center shrink-0">
            <span className="text-[8.5px] font-black text-rose-950 uppercase tracking-wider leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-slate-50 rounded-xl border border-rose-500 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="rose" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="text-[12px] font-black uppercase text-slate-900 block leading-tight py-0.5">SCAN & RATE</span>
                <span className="text-[9.5px] font-bold text-rose-600 uppercase block">LEAVE A REVIEW</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-500 font-bold block">Takes 15 Seconds</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#BE123C" />
            </div>
            <div className="pt-0.5 border-t border-rose-100 flex items-center justify-between text-[7.5px] text-rose-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span className="text-rose-700">No App Download Needed</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="rose" />
          <TrustMottoStrip text="⚡ 10-Second Review • Help Our Local Shop Grow & Prosper! ⚡" variant="rose" />
          <StandardSocialDock accentColor="#BE123C" />
        </div>
      );

    case 'pattern_16_smartphone_mockup':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-slate-50 justify-between overflow-hidden">
          <div className="flex items-center justify-between gap-2 pt-0.5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" borderColor="border-blue-600" accentColor="#1E40AF" />
              <div className="min-w-0">
                <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-bold text-blue-700 uppercase tracking-wide leading-tight">{tagline}</p>
              </div>
            </div>
            {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-blue-600 shrink-0">{quote}</span>}
          </div>
          <div className="shrink-0 relative mx-auto w-full max-w-[280px] bg-slate-900 rounded-[20px] p-2 shadow-md border-2 border-slate-700 flex flex-col justify-between">
            <div className="w-14 h-2 bg-black rounded-full mx-auto mb-1 shrink-0" />
            <div className="bg-white rounded-lg p-2 flex flex-col items-center text-center space-y-1 shrink-0">
              <StepScanGuide variant="blue" />
              <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[7.5px] font-bold shrink-0"><GoogleGLogo size={11} /><span>Google Review Portal</span></div>
              <div className="py-0.5 flex items-center justify-center"><ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#2563EB" /></div>
              <div className="shrink-0">
                <div className="text-[12px] text-[#FBBC05] leading-none mb-0.5">★★★★★</div>
                <span className="text-[8.5px] font-black text-slate-900 uppercase">Point Camera to Post Review</span>
                <span className="text-[7px] text-slate-500 font-medium block leading-tight">⚡ Instant 1-Tap Google Verified Review</span>
              </div>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="blue" />
          <TrustMottoStrip text="📱 Instant Mobile Camera Scan • Thank You For Your 5 Stars! ⭐" variant="blue" />
          <StandardSocialDock accentColor="#2563EB" />
        </div>
      );

    case 'pattern_17_geometric_mosaic':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-white justify-between overflow-hidden">
          <div className="p-2 bg-indigo-900 text-white rounded-xl flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-black uppercase tracking-tight text-white leading-tight py-0.5">{name}</h2>
              <p className="text-[8.5px] font-bold uppercase tracking-wider text-indigo-300 leading-tight">{tagline}</p>
            </div>
            <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" shape="rounded-lg" borderColor="border-rose-400" accentColor="#312E81" />
          </div>
          <div className="py-0.5 px-2 bg-indigo-50 rounded-md text-center border border-indigo-200 shrink-0">
            <span className="text-[8.5px] font-black text-indigo-950 uppercase tracking-wider leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-slate-50 rounded-xl border border-slate-200 flex flex-col space-y-1.5">
            <StepScanGuide variant="indigo" />
            <div className="grid grid-cols-2 gap-2 items-center py-1">
              <div className="p-2 bg-white rounded-lg border border-slate-200 text-center space-y-0.5 flex flex-col justify-center h-full">
                <span className="text-[11px] font-black uppercase text-indigo-950 leading-tight py-0.5">REVIEW US ON GOOGLE</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-500 font-bold">Verified 5.0 Star</span>
              </div>
              <div className="flex justify-center"><ScannableQrBox qrPngUrl={qrPngUrl} size={120} cornerColor="#312E81" /></div>
            </div>
            <div className="pt-0.5 border-t border-slate-200 flex items-center justify-between text-[7.5px] text-indigo-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Verified 5.0 Star Rating</span>
              <span>Takes Under 15 Seconds</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="indigo" />
          <TrustMottoStrip text="★ Bauhaus Precision Craft • Your 5-Star Review Fuels Our Passion ★" variant="indigo" />
          <StandardSocialDock accentColor="#312E81" />
        </div>
      );

    case 'pattern_18_emerald_botanical':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-gradient-to-b from-emerald-50 via-white to-emerald-50/40 border border-emerald-800/30 justify-between overflow-hidden">
          <div className="pt-0.5 pb-1 border-b border-emerald-700/30 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PatternLogo logoUrl={logoUrl} name={name} size="w-10 h-10" borderColor="border-emerald-600" accentColor="#064E3B" />
                <div className="min-w-0">
                  <h2 className="text-[13px] font-black uppercase tracking-tight text-emerald-950 leading-tight py-0.5">{name}</h2>
                  <p className="text-[8.5px] font-bold uppercase tracking-wider text-emerald-800 leading-tight">{tagline}</p>
                </div>
              </div>
              {quote && <span className="font-['Caveat',cursive] text-[16px] font-bold text-emerald-700 shrink-0">{quote}</span>}
            </div>
          </div>
          <div className="py-0.5 px-2 bg-emerald-100/70 rounded-md border border-emerald-300 text-center shrink-0">
            <span className="text-[8.5px] font-black tracking-widest text-emerald-950 uppercase leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl border border-emerald-300 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="emerald" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <div className="w-7 h-7 rounded-full bg-emerald-50 mx-auto flex items-center justify-center border border-emerald-200"><GoogleGLogo size={14} /></div>
                <span className="text-[11px] font-black uppercase text-emerald-950 block leading-tight py-0.5">SHARE YOUR THOUGHTS</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] font-bold text-emerald-700 block">5.0 Star Verified Rating</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#064E3B" />
            </div>
            <div className="pt-0.5 border-t border-emerald-100 flex items-center justify-between text-[7.5px] text-emerald-950 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Verified 5.0 Star Rating</span>
              <span className="text-emerald-700">Fast 10-Second Process</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="emerald" />
          <TrustMottoStrip text="🍃 Nurtured With Excellence • Thank You For Your 5-Star Rating! 🍃" variant="emerald" />
          <StandardSocialDock accentColor="#064E3B" />
        </div>
      );

    case 'pattern_19_diamond_crest':
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-slate-50 border border-slate-300 justify-between overflow-hidden">
          <div className="text-center space-y-0.5 pt-0.5 border-b border-slate-300 pb-1 shrink-0">
            <span className="text-[8px] font-black tracking-widest text-slate-500 uppercase block leading-tight">DIAMOND CREST COLLECTION</span>
            <div className="flex items-center justify-center gap-2">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" shape="rounded-full" borderColor="border-slate-400" accentColor="#334155" />
              <div className="text-left min-w-0">
                <h2 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <p className="text-[8.5px] font-bold text-slate-600 uppercase tracking-wider leading-tight">{tagline}</p>
              </div>
            </div>
          </div>
          <div className="py-0.5 px-2 bg-white rounded text-center border border-slate-200 shrink-0">
            <span className="text-[8.5px] font-black tracking-widest text-slate-800 uppercase leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-white rounded-xl border border-slate-300 shadow-xs flex flex-col space-y-1.5">
            <StepScanGuide variant="slate" />
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="text-center flex-1 space-y-0.5">
                <span className="text-[12px] font-black uppercase tracking-wider text-slate-950 block leading-tight py-0.5">RATE ON GOOGLE</span>
                <div className="text-[13px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[8px] text-slate-600 font-bold block">Direct Verified Review</span>
              </div>
              <ScannableQrBox qrPngUrl={qrPngUrl} size={112} cornerColor="#334155" />
            </div>
            <div className="pt-0.5 border-t border-slate-200 flex items-center justify-between text-[7.5px] text-slate-800 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Direct Official Review</span>
              <span>Instant Camera Scan</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="slate" />
          <TrustMottoStrip text="💎 Handcrafted Excellence • Thank You For Your 5-Star Trust 💎" variant="slate" />
          <StandardSocialDock variant="dark" accentColor="#334155" />
        </div>
      );

    case 'pattern_20_quad_matrix':
    default:
      return (
        <div className="relative z-10 p-2.5 pb-0 flex flex-col h-full bg-white justify-between overflow-hidden">
          <div className="grid grid-cols-2 gap-2 pb-1 border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-1.5">
              <PatternLogo logoUrl={logoUrl} name={name} size="w-9 h-9" shape="rounded-lg" borderColor="border-slate-800" accentColor="#1E293B" />
              <div className="min-w-0">
                <h2 className="text-[12.5px] font-black uppercase text-slate-900 tracking-tight leading-tight py-0.5">{name}</h2>
                <span className="text-[8px] text-slate-500 font-bold uppercase block leading-tight mt-0.5">{tagline}</span>
              </div>
            </div>
            <div className="p-1.5 bg-blue-50 rounded-lg border border-blue-200 text-center flex flex-col justify-center">
              <div className="text-[12px] text-[#FBBC05] leading-none">★★★★★</div>
              <span className="text-[8.5px] font-black text-blue-900 uppercase mt-0.5">5.0 Star Rated</span>
              <span className="text-[7.5px] text-slate-500 font-semibold">Google Reviews</span>
            </div>
          </div>
          <div className="py-0.5 px-2 bg-slate-50 rounded-md text-center border border-slate-200 shrink-0">
            <span className="text-[8.5px] font-black tracking-widest text-slate-800 uppercase leading-tight">{highlights}</span>
          </div>
          <div className="shrink-0 p-2 bg-slate-50 rounded-xl border border-slate-200 flex flex-col space-y-1.5">
            <StepScanGuide variant="slate" />
            <div className="grid grid-cols-2 gap-2 items-center py-1">
              <div className="text-center space-y-0.5">
                <div className="w-7 h-7 rounded-full bg-white mx-auto flex items-center justify-center shadow-xs border border-slate-200"><GoogleGLogo size={14} /></div>
                <span className="text-[11px] font-black uppercase text-slate-900 block leading-tight py-0.5">SCAN TO REVIEW</span>
                <div className="text-[12px] text-[#FBBC05] leading-none">★★★★★</div>
                <span className="text-[7.5px] text-slate-500 block font-medium">Instant Google Form</span>
              </div>
              <div className="flex justify-center"><ScannableQrBox qrPngUrl={qrPngUrl} size={120} cornerColor="#1E293B" /></div>
            </div>
            <div className="pt-0.5 border-t border-slate-200 flex items-center justify-between text-[7.5px] text-slate-800 font-bold px-1 leading-tight shrink-0">
              <span>⚡ Fast 10-Second Review</span>
              <span>No App Download Needed</span>
            </div>
          </div>
          <RichContactCard address={address} phone={phone} hours={hours} variant="slate" />
          <TrustMottoStrip text="⭐ Your 5-Star Feedback Helps Our Business Grow! Thank You! ⭐" variant="slate" />
          <StandardSocialDock accentColor="#1E293B" />
        </div>
      );
  }
}
