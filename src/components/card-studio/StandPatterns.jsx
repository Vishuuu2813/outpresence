'use client';

import { useState } from 'react';
import { formatImageUrl } from '@/lib/client/imageUtils.js';

/**
 * 20 Brand-New Bespoke Business Stand Card Themes with Premium Google Fonts
 * (Playfair Display, Cormorant Garamond, Plus Jakarta Sans, Space Grotesk, Outfit, Caveat).
 * Calibrated for zero vertical overflow / zero footer clipping and crisp 300 DPI exports.
 */

export const STAND_PATTERNS = [
  { id: 'theme_01_bistro_gold', number: 1, name: 'Saffron & Onyx Bistro', category: 'Restaurant & Dining', accentColor: '#B45309', desc: 'Playfair luxury serif header, obsidian & warm cream dining card.' },
  { id: 'theme_02_espresso_linen', number: 2, name: 'Crema & Linen Espresso', category: 'Bakery, Cafe & Coffee', accentColor: '#78350F', desc: 'Artisanal cream stationery with handwritten quote & coffee warmth.' },
  { id: 'theme_03_sovereign_estate', number: 3, name: 'Marble Sovereign Estate', category: 'Real Estate & Builders', accentColor: '#0F172A', desc: 'Architectural navy-slate framing with gold hairline & verified crest.' },
  { id: 'theme_04_atelier_blush', number: 4, name: 'Rosewood Atelier Beauty', category: 'Salon, Spa & Bridal', accentColor: '#9D174D', desc: 'Cormorant editorial serif with champagne blush frame & glow badge.' },
  { id: 'theme_05_nordic_clinic', number: 5, name: 'Nordic Clinical Precision', category: 'Clinic, Dental & Care', accentColor: '#0369A1', desc: 'Glacier white & medical sky precision with certified patient shield.' },
  { id: 'theme_06_kinetic_gym', number: 6, name: 'Kinetic Carbon Vault', category: 'Gym, CrossFit & Sports', accentColor: '#10B981', desc: 'Outfit ultra-bold carbon black theme with high-contrast volt green QR.' },
  { id: 'theme_07_couture_ivory', number: 7, name: 'Cartier Ivory & Onyx', category: 'Jewellery & Couture', accentColor: '#1C1917', desc: 'Double hairline museum crest tailored for fine jewellery showrooms.' },
  { id: 'theme_08_riviera_hotel', number: 8, name: 'Riviera Concierge Suite', category: 'Hotel, Resort & Stay', accentColor: '#1E3A8A', desc: 'Mediterranean royal azure keycard aesthetic for 5-star guestbooks.' },
  { id: 'theme_09_apex_auto', number: 9, name: 'Apex Motorsport Garage', category: 'Automotive & Detailing', accentColor: '#DC2626', desc: 'Gunmetal slate & crimson racing stripe with sharp QR podium.' },
  { id: 'theme_10_swiss_monolith', number: 10, name: 'Monolith Swiss Grid', category: 'Tech Agency & Office', accentColor: '#18181B', desc: 'Space Grotesk + strict typographic grid inspired by Linear & Braun.' },
  { id: 'theme_11_celestial_brass', number: 11, name: 'Celestial Brass Sanctuary', category: 'Wellness, Vastu & Spa', accentColor: '#854D0E', desc: 'Warm sand parchment & antique brass border for serene studios.' },
  { id: 'theme_12_emerald_botanical', number: 12, name: 'Botanical Forest Veranda', category: 'Eco Luxury & Organic', accentColor: '#064E3B', desc: 'Deep forest emerald & warm ivory contrast with heritage serif.' },
  { id: 'theme_13_cobalt_checkout', number: 13, name: 'Checkout Counter Pro', category: 'Retail & Supermarket', accentColor: '#1D4ED8', desc: 'High-visibility retail stand engineered for busy POS counters.' },
  { id: 'theme_14_editorial_lens', number: 14, name: 'Editorial Film Contact', category: 'Photography & Events', accentColor: '#3F3F46', desc: 'Gallery print border with subtle corner crop marks & DM serif.' },
  { id: 'theme_15_oxford_scholars', number: 15, name: 'Oxford Heritage Academy', category: 'Education & Coaching', accentColor: '#1E293B', desc: 'Classic collegiate navy crest & structured achievement ribbon.' },
  { id: 'theme_16_savile_advisory', number: 16, name: 'Savile Row Advisory', category: 'Legal, CA & Finance', accentColor: '#334155', desc: 'Muted charcoal pinstripe border crafted for law & wealth firms.' },
  { id: 'theme_17_terracotta_paw', number: 17, name: 'Warm Clay Companion', category: 'Pet Care & Veterinary', accentColor: '#C2410C', desc: 'Warm terracotta & sage card designed for pet clinics & boutiques.' },
  { id: 'theme_18_velvet_noir', number: 18, name: 'Velvet Midnight Lounge', category: 'Lounge, Bar & Nightlife', accentColor: '#D4AF37', desc: 'Deep midnight black velvet paired with champagne gold QR illumination.' },
  { id: 'theme_19_bauhaus_stone', number: 19, name: 'Bauhaus Travertine', category: 'Interior Design & Studio', accentColor: '#57534E', desc: 'Warm travertine stone composition with bold architectural balance.' },
  { id: 'theme_20_titanium_nfc', number: 20, name: 'Titanium NFC + QR Hybrid', category: 'Universal Smart Card', accentColor: '#0F172A', desc: 'Apple-inspired titanium finish showcasing contactless NFC + QR flow.' },
];

export function PatternLogo({
  logoUrl,
  name = 'Business',
  size = 'w-9 h-9',
  borderColor = 'border-slate-200',
  bgColor = 'bg-white',
  shape = 'rounded-full',
  accentColor = '#0F172A',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const formattedUrl = formatImageUrl(logoUrl, true);

  return (
    <div className={`${size} ${shape} border ${borderColor} ${bgColor} shadow-xs shrink-0 flex items-center justify-center overflow-hidden p-0.5`}>
      {formattedUrl && !imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={formattedUrl}
          crossOrigin="anonymous"
          alt={`${name} logo`}
          className="h-full w-full object-contain pointer-events-none block"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div
          className={`h-full w-full ${shape} flex items-center justify-center font-luxury font-bold text-sm text-white select-none`}
          style={{ background: accentColor }}
        >
          {(name || 'O').charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export function GoogleGLogo({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: `${size}px`, height: `${size}px` }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'w-3 h-3' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m3.53 13.06c-.15.42-.86.8-1.2.85-.32.05-.72.07-1.16-.07-.27-.09-.61-.2-1.05-.39-1.85-.8-3.06-2.66-3.15-2.79-.09-.12-.75-1-.75-1.91 0-.91.47-1.35.64-1.54.17-.18.37-.23.49-.23h.35c.11 0 .26-.04.41.31.15.36.52 1.27.57 1.36.05.09.08.2.01.32-.06.12-.09.2-.18.3-.09.11-.19.24-.27.32-.09.09-.19.19-.08.37.11.18.49.81 1.05 1.31.72.64 1.33.84 1.52.93.19.09.3.08.41-.05.11-.12.48-.56.61-.75.13-.19.26-.16.44-.09.18.06 1.13.53 1.32.63.19.09.32.14.37.22.05.08.05.47-.1.89Z" />
    </svg>
  );
}

export function PhoneCallIcon({ className = 'w-3 h-3' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export function MapPinIcon({ className = 'w-3 h-3' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-3 h-3' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function NfcWaveIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M5 10a10 10 0 0 1 14 0" />
      <path d="M8 13.5a6 6 0 0 1 8 0" />
      <circle cx="12" cy="17.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function ScannableQr({ qrPngUrl, size = 128, frameColor = '#0F172A' }) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-1.5 shadow-sm"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <span className="pointer-events-none absolute -left-0.5 -top-0.5 h-3.5 w-3.5 rounded-tl-md border-l-[3px] border-t-[3px]" style={{ borderColor: frameColor }} />
      <span className="pointer-events-none absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-tr-md border-r-[3px] border-t-[3px]" style={{ borderColor: frameColor }} />
      <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 h-3.5 w-3.5 rounded-bl-md border-b-[3px] border-l-[3px]" style={{ borderColor: frameColor }} />
      <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-br-md border-b-[3px] border-r-[3px]" style={{ borderColor: frameColor }} />
      <div className="relative h-full w-full">
        {qrPngUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrPngUrl} alt="Scan QR" className="h-full w-full object-contain pointer-events-none block" />
        ) : (
          <div className="grid h-full w-full place-items-center rounded bg-slate-100 text-xs font-bold text-slate-400">QR</div>
        )}
        <div className="pointer-events-none absolute inset-0 m-auto flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white p-0.5 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-transparent.png" alt="OutPresence" className="h-full w-full object-contain" />
        </div>
      </div>
    </div>
  );
}

function StandFooterDock({ bg = '#0F172A', dark = false, accent = '#FFFFFF' }) {
  return (
    <div
      className={`shrink-0 px-3.5 py-2 ${dark ? 'bg-black/95 text-white border-t border-white/10' : 'text-white'}`}
      style={!dark ? { background: bg } : undefined}
    >
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          { label: 'WhatsApp', Icon: WhatsAppIcon, pill: 'bg-[#25D366]' },
          { label: 'Instagram', Icon: InstagramIcon, pill: 'bg-[#E1306C]' },
          { label: 'Call Us', Icon: PhoneCallIcon, pill: 'bg-[#10B981]' },
          { label: 'Maps', Icon: MapPinIcon, pill: 'bg-[#EA4335]' },
        ].map(({ label, Icon, pill }) => (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <span className={`grid h-8 w-8 place-items-center rounded-xl ${pill} text-white shadow-sm ring-1 ring-white/25`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="font-modern text-[8.5px] font-bold tracking-tight opacity-95">{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-center gap-1.5 border-t border-white/15 pt-1 font-modern text-[8px] tracking-wider opacity-95">
        <span>POWERED BY</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-transparent.png"
          alt="OutPresence"
          className="h-3.5 w-3.5 rounded-[3px] bg-white p-[1px] object-contain"
        />
        <strong style={{ color: dark ? accent : '#FFFFFF' }}>OUTPRESENCE</strong>
      </div>
    </div>
  );
}

const THEME_PALETTES = {
  theme_01_bistro_gold: {
    canvas: 'bg-[#FAF8F4] text-[#1C1917]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#B45309',
    badge: 'SIGNATURE DINING · EST. 5.0',
    heroTitle: 'Taste & Review',
    cardBg: 'bg-white border-amber-200/80',
    darkDock: false,
  },
  theme_02_espresso_linen: {
    canvas: 'bg-[#F5EFE6] text-[#2C1810]',
    headerFont: 'font-editorial',
    bodyFont: 'font-modern',
    accent: '#78350F',
    badge: 'ARTISANAL ROASTERY & CAFE',
    heroTitle: 'Loved Your Cup?',
    cardBg: 'bg-[#FFFDF9] border-[#D6C7B2]',
    darkDock: false,
  },
  theme_03_sovereign_estate: {
    canvas: 'bg-[#F8FAFC] text-[#0F172A]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#0F172A',
    badge: 'VERIFIED REALTY PARTNER',
    heroTitle: 'Share Your Trust',
    cardBg: 'bg-white border-slate-300',
    darkDock: false,
  },
  theme_04_atelier_blush: {
    canvas: 'bg-[#FFF8F9] text-[#3B0764]',
    headerFont: 'font-editorial italic',
    bodyFont: 'font-modern',
    accent: '#9D174D',
    badge: 'SALON · AESTHETICS · SPA',
    heroTitle: 'Rate Your Glow',
    cardBg: 'bg-white border-rose-200',
    darkDock: false,
  },
  theme_05_nordic_clinic: {
    canvas: 'bg-[#F0F9FF] text-[#0C4A6E]',
    headerFont: 'font-outfit',
    bodyFont: 'font-modern',
    accent: '#0369A1',
    badge: 'CERTIFIED CLINICAL CARE',
    heroTitle: 'Patient Feedback',
    cardBg: 'bg-white border-sky-200',
    darkDock: false,
  },
  theme_06_kinetic_gym: {
    canvas: 'bg-[#090D16] text-white',
    headerFont: 'font-outfit',
    bodyFont: 'font-geometric',
    accent: '#10B981',
    badge: 'STRENGTH & CONDITIONING',
    heroTitle: 'RATE YOUR WORKOUT',
    cardBg: 'bg-[#111827] border-emerald-500/40',
    darkMode: true,
    darkDock: true,
  },
  theme_07_couture_ivory: {
    canvas: 'bg-[#FDFCF9] text-[#1C1917]',
    headerFont: 'font-editorial',
    bodyFont: 'font-modern',
    accent: '#292524',
    badge: 'HAUTE COUTURE & JEWELS',
    heroTitle: 'Client Impressions',
    cardBg: 'bg-white border-stone-300',
    darkDock: false,
  },
  theme_08_riviera_hotel: {
    canvas: 'bg-[#F8FAFF] text-[#1E3A8A]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#1E3A8A',
    badge: 'BOUTIQUE HOSPITALITY',
    heroTitle: 'Guestbook Review',
    cardBg: 'bg-white border-blue-200',
    darkDock: false,
  },
  theme_09_apex_auto: {
    canvas: 'bg-[#111318] text-white',
    headerFont: 'font-geometric',
    bodyFont: 'font-modern',
    accent: '#DC2626',
    badge: 'PRECISION AUTO STUDIO',
    heroTitle: 'RATE OUR SERVICE',
    cardBg: 'bg-[#1B1F27] border-red-500/40',
    darkMode: true,
    darkDock: true,
  },
  theme_10_swiss_monolith: {
    canvas: 'bg-white text-[#18181B]',
    headerFont: 'font-geometric',
    bodyFont: 'font-modern',
    accent: '#18181B',
    badge: 'STUDIO // VERIFIED',
    heroTitle: 'Review on Google',
    cardBg: 'bg-zinc-50 border-zinc-900',
    darkDock: false,
  },
  theme_11_celestial_brass: {
    canvas: 'bg-[#FEF9EF] text-[#451A03]',
    headerFont: 'font-editorial',
    bodyFont: 'font-modern',
    accent: '#854D0E',
    badge: 'HOLISTIC SANCTUARY',
    heroTitle: 'Share Blessings',
    cardBg: 'bg-white border-amber-300',
    darkDock: false,
  },
  theme_12_emerald_botanical: {
    canvas: 'bg-[#ECFDF5] text-[#064E3B]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#064E3B',
    badge: 'ORGANIC BOTANICAL LUXURY',
    heroTitle: 'Share Your Visit',
    cardBg: 'bg-white border-emerald-300',
    darkDock: false,
  },
  theme_13_cobalt_checkout: {
    canvas: 'bg-white text-[#0F172A]',
    headerFont: 'font-outfit',
    bodyFont: 'font-modern',
    accent: '#1D4ED8',
    badge: 'FAST CHECKOUT COUNTER',
    heroTitle: 'SCAN & RATE 5★',
    cardBg: 'bg-blue-50/50 border-blue-300',
    darkDock: false,
  },
  theme_14_editorial_lens: {
    canvas: 'bg-[#F4F4F5] text-[#18181B]',
    headerFont: 'font-editorial italic',
    bodyFont: 'font-geometric',
    accent: '#3F3F46',
    badge: 'VISUALS & PRODUCTION',
    heroTitle: 'Frame Your Review',
    cardBg: 'bg-white border-zinc-300',
    darkDock: false,
  },
  theme_15_oxford_scholars: {
    canvas: 'bg-[#F8FAFC] text-[#1E293B]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#1E293B',
    badge: 'ACADEMY OF EXCELLENCE',
    heroTitle: 'Student & Parent Review',
    cardBg: 'bg-white border-slate-300',
    darkDock: false,
  },
  theme_16_savile_advisory: {
    canvas: 'bg-[#F1F5F9] text-[#0F172A]',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#334155',
    badge: 'ADVISORY & COUNSEL',
    heroTitle: 'Client Testimonial',
    cardBg: 'bg-white border-slate-300',
    darkDock: false,
  },
  theme_17_terracotta_paw: {
    canvas: 'bg-[#FFF7ED] text-[#431407]',
    headerFont: 'font-outfit',
    bodyFont: 'font-modern',
    accent: '#C2410C',
    badge: 'PET CARE & WELLNESS',
    heroTitle: 'Paw-sitive Review',
    cardBg: 'bg-white border-orange-200',
    darkDock: false,
  },
  theme_18_velvet_noir: {
    canvas: 'bg-[#09090B] text-white',
    headerFont: 'font-luxury',
    bodyFont: 'font-modern',
    accent: '#D4AF37',
    badge: 'VIP LOUNGE & HOSPITALITY',
    heroTitle: 'Rate the Experience',
    cardBg: 'bg-[#141417] border-[#D4AF37]/50',
    darkMode: true,
    darkDock: true,
  },
  theme_19_bauhaus_stone: {
    canvas: 'bg-[#F5F5F0] text-[#1C1917]',
    headerFont: 'font-geometric',
    bodyFont: 'font-modern',
    accent: '#57534E',
    badge: 'ARCHITECTURE & INTERIORS',
    heroTitle: 'Design Impressions',
    cardBg: 'bg-white border-stone-300',
    darkDock: false,
  },
  theme_20_titanium_nfc: {
    canvas: 'bg-gradient-to-b from-slate-50 via-white to-slate-100 text-[#0F172A]',
    headerFont: 'font-outfit',
    bodyFont: 'font-modern',
    accent: '#0F172A',
    badge: 'NFC TAP + QR SMART CARD',
    heroTitle: 'Tap or Scan Camera',
    cardBg: 'bg-white border-slate-200',
    darkDock: false,
  },
};

export function StandPatternRenderer({ patternId = 'theme_01_bistro_gold', data = {}, showQr = true }) {
  const palette = THEME_PALETTES[patternId] || THEME_PALETTES.theme_01_bistro_gold;

  // Never let empty strings ("") erase visible layout preview
  const name = (data.name || '').trim() || 'AURELIA BISTRO & ROASTERY';
  const tagline = (data.tagline || '').trim() || 'ARTISANAL FLAVORS & 5-STAR HOSPITALITY';
  const quote = (data.quote || '').trim() || 'Excellence in every visit';
  const highlights = (data.highlights || '').trim() || 'SIGNATURE QUALITY | VERIFIED SERVICE | 5★ TRUST';
  const highlightTags = highlights
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  const address = (data.address || '').trim() || 'Connaught Place, New Delhi 110001';
  const phone = (data.phone || '').trim() || '+91 98765 43210';
  const hours = (data.hours || '').trim() || '10:00 AM - 10:30 PM';
  const whatsapp = (data.whatsapp || '').trim() || phone;
  const instagramRaw = (data.instagram || '').trim();
  const instagramHandle = instagramRaw
    ? '@' + instagramRaw.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '').replace(/^@/, '')
    : `@${(data.slug || 'official').replace(/[^a-z0-9]/gi, '')}`;
  const websiteLabel = (data.website || '').trim()
    ? (data.website || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '')
    : data.slug
      ? `outpresence.in/p/${data.slug}`
      : 'Verified Official Profile';
  const effectiveAccent = (data.accentColor || '').trim() || palette.accent;
  const isDark = Boolean(palette.darkMode);

  // Split Architectural Layout for #10 Swiss, #6 Gym, #9 Auto, #20 NFC
  const isSplitNfc = patternId === 'theme_20_titanium_nfc' || patternId === 'theme_06_kinetic_gym';

  return (
    <div className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${palette.canvas} ${palette.bodyFont}`}>
      {/* Top Hairline Accent Bar */}
      <div className="h-2 w-full shrink-0" style={{ background: effectiveAccent }} />

      {/* Main Content Container — tightly balanced edge-to-edge vertical rhythm */}
      <div className="flex flex-1 flex-col gap-2 px-3.5 py-2 min-h-0">
        {/* Header Row */}
        <div
          className="flex items-center justify-between gap-2.5 border-b pb-2 shrink-0"
          style={{ borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.1)' }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <PatternLogo
              logoUrl={data.logoUrl}
              name={name}
              size="w-11 h-11"
              shape={patternId === 'theme_10_swiss_monolith' ? 'rounded-xl' : 'rounded-full'}
              borderColor={isDark ? 'border-white/25' : 'border-slate-300'}
              accentColor={effectiveAccent}
            />
            <div className="min-w-0">
              <p className="truncate text-[8px] font-extrabold uppercase tracking-[0.14em]" style={{ color: effectiveAccent }}>
                {palette.badge}
              </p>
              <h2 className={`${palette.headerFont} line-clamp-2 text-[15.5px] font-extrabold leading-tight tracking-tight`}>
                {name}
              </h2>
              <p className={`truncate text-[8.5px] font-semibold uppercase tracking-wide ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                {tagline}
              </p>
            </div>
          </div>
          {isSplitNfc ? (
            <div className="flex shrink-0 flex-col items-center rounded-xl border px-2 py-1.5" style={{ borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.15)' }}>
              <NfcWaveIcon className="h-4 w-4" />
              <span className="text-[7.5px] font-extrabold uppercase tracking-wider">NFC</span>
            </div>
          ) : (
            <span className="font-['Caveat',cursive] shrink-0 text-[15px] font-bold leading-none text-right max-w-[92px]" style={{ color: effectiveAccent }}>
              {quote}
            </span>
          )}
        </div>

        {/* Highlights Badges Grid */}
        <div className="grid grid-cols-3 gap-1.5 shrink-0">
          {highlightTags.map((tag) => (
            <div
              key={tag}
              className="flex items-center justify-center rounded-lg border px-1.5 py-1 text-center"
              style={{
                borderColor: isDark ? 'rgba(255,255,255,0.16)' : `${effectiveAccent}33`,
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : `${effectiveAccent}10`,
              }}
            >
              <span className="truncate text-[7.5px] font-extrabold uppercase tracking-wide">{tag}</span>
            </div>
          ))}
        </div>

        {/* Centerpiece QR & Google 5-Star Podium — flex-1 fills available core height cleanly */}
        <div className={`flex flex-1 flex-col justify-between rounded-2xl border p-3 shadow-sm min-h-0 ${palette.cardBg}`}>
          <div
            className="flex items-center justify-between border-b pb-1.5 text-[8.5px] font-bold"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)' }}
          >
            <span className="inline-flex items-center gap-1">
              <span className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-black text-white" style={{ background: effectiveAccent }}>1</span>
              Open Camera
            </span>
            <span className="opacity-40">→</span>
            <span className="inline-flex items-center gap-1">
              <span className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-black text-white" style={{ background: effectiveAccent }}>2</span>
              Scan QR
            </span>
            <span className="opacity-40">→</span>
            <span className="inline-flex items-center gap-1">
              <span className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-black text-white" style={{ background: effectiveAccent }}>3</span>
              Post 5★ Review
            </span>
          </div>

          <div className="my-auto flex items-center justify-between gap-2.5 py-1">
            <div className="flex flex-1 flex-col items-center text-center">
              <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-900 shadow-2xs">
                <GoogleGLogo size={13} />
                <span className="text-[9.5px] font-extrabold tracking-tight">Google Review</span>
              </div>
              <p className={`${palette.headerFont} mt-1.5 text-[17.5px] font-extrabold leading-tight`}>
                {palette.heroTitle}
              </p>
              <div className="mt-1 text-[16px] leading-none tracking-widest text-[#FBBC05]">★★★★★</div>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[8px] font-bold text-amber-800 border border-amber-200/80">
                Verified 5.0 Star Experience
              </span>
              <span className={`mt-1 text-[8px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                Takes under 10 seconds · AI Assisted
              </span>
            </div>

            {showQr ? (
              <ScannableQr qrPngUrl={data.qrPngUrl} size={128} frameColor={effectiveAccent} />
            ) : data.qrPrintSlotOnly ? (
              <div className="h-[128px] w-[128px] shrink-0 rounded-2xl border border-slate-200 bg-white shadow-2xs" />
            ) : (
              <div
                className={`flex h-[128px] w-[128px] shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-3 text-center ${
                  isDark ? 'border-white/25 bg-white/5 text-slate-300' : 'border-slate-300 bg-slate-50/90 text-slate-500'
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider">QR Slot</span>
                <span className="mt-1 text-[8.5px] leading-tight opacity-85">Assign QR after design</span>
              </div>
            )}
          </div>

          <div
            className="flex items-center justify-between border-t pt-1.5 text-[8px] font-semibold opacity-85"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)' }}
          >
            <span>Instant 1-Tap Verified Portal</span>
            <span>No App Required</span>
          </div>
        </div>

        {/* Rich Business Details & Contact Card */}
        <div className={`rounded-2xl border px-3 py-2 text-[9px] shrink-0 space-y-1 ${palette.cardBg}`}>
          <div className="flex items-start gap-2 font-semibold">
            <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-2 leading-snug">{address}</span>
          </div>
          <div
            className="grid grid-cols-2 gap-2 border-t pt-1.5 text-[9px] font-semibold"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)' }}
          >
            <span className="flex items-center gap-1.5 truncate font-bold">
              <PhoneCallIcon className="h-3 w-3 shrink-0" /> {phone}
            </span>
            <span className="truncate text-right opacity-85">{hours}</span>
          </div>
          <div
            className="grid grid-cols-2 gap-2 border-t pt-1.5 text-[8.5px] font-semibold opacity-90"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)' }}
          >
            <span className="flex items-center gap-1.5 truncate">
              <InstagramIcon className="h-3 w-3 shrink-0" /> {instagramHandle}
            </span>
            <span className="flex items-center justify-end gap-1.5 truncate">
              <WhatsAppIcon className="h-3 w-3 shrink-0" /> {whatsapp}
            </span>
          </div>
          <div
            className="border-t pt-1 text-center text-[8px] font-semibold opacity-75 truncate"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }}
          >
            {websiteLabel} · Your 5-Star Feedback Helps Us Grow!
          </div>
        </div>
      </div>

      {/* Bottom Dock — bigger social & action icons pinned cleanly */}
      <StandFooterDock bg={effectiveAccent} dark={palette.darkDock} accent={effectiveAccent} />
    </div>
  );
}
