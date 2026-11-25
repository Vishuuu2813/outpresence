'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, ExternalLink, RefreshCw, Save, Star } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { ImageUpload } from '@/components/ui/ImageUpload.jsx';

function formatExpiryInfo(expiresAt) {
  if (!expiresAt) {
    return {
      headline: 'Active - No expiry set',
      subtext: 'Your workspace is active with no expiration limit.',
      pill: 'Active',
      tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
      pillTone: 'bg-emerald-100 text-emerald-800',
    };
  }
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return null;
  const daysLeft = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (daysLeft < 0) {
    const ago = Math.abs(daysLeft);
    return {
      headline: `Expired ${ago} ${ago === 1 ? 'day' : 'days'} ago`,
      subtext: `Validity ended on ${formattedDate}. Contact OutPresence to renew.`,
      pill: 'Expired',
      tone: 'border-red-200 bg-red-50/80 text-red-900',
      pillTone: 'bg-red-100 text-red-800',
    };
  }
  if (daysLeft === 0) {
    return {
      headline: 'Expires today',
      subtext: `Valid until ${formattedDate}. Contact OutPresence to extend access.`,
      pill: 'Expiring Today',
      tone: 'border-amber-200 bg-amber-50/80 text-amber-900',
      pillTone: 'bg-amber-100 text-amber-800',
    };
  }
  if (daysLeft <= 7) {
    return {
      headline: `Expires in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`,
      subtext: `Valid until ${formattedDate}. Contact OutPresence to renew soon.`,
      pill: 'Expiring Soon',
      tone: 'border-amber-200 bg-amber-50/80 text-amber-900',
      pillTone: 'bg-amber-100 text-amber-800',
    };
  }
  return {
    headline: `Expires in ${daysLeft} days`,
    subtext: `Valid until ${formattedDate}`,
    pill: 'Active',
    tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
    pillTone: 'bg-emerald-100 text-emerald-800',
  };
}

export default function DashboardProfilePage() {
  const { user, activeBusiness, refresh } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingPlaces, setSyncingPlaces] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [placeId, setPlaceId] = useState('');
  const [googlePlaces, setGooglePlaces] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);

  const [bizForm, setBizForm] = useState({
    name: '',
    tagline: '',
    description: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    instagram: '',
    fullAddress: '',
    googleMapsUrl: '',
    googleReviewUrl: '',
    accentColor: '#1b66f0',
    logoUrl: '',
    coverImageUrl: '',
    ctaText: 'Share Your Experience',
    aboutTitle: 'Our Story',
    buttonText: 'Write a Review',
  });

  useEffect(() => {
    if (!activeBusiness?._id) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.get(`/api/businesses/${activeBusiness._id}`, { fresh: true }),
      api.get(`/api/profiles/business/${activeBusiness._id}`, { fresh: true }).catch(() => null),
    ])
      .then(([biz, prof]) => {
        if (cancelled || !biz) return;
        setBizForm({
          name: biz.name || '',
          tagline: biz.tagline || '',
          description: biz.description || '',
          phone: biz.phone || '',
          whatsapp: biz.whatsapp || '',
          email: biz.email || '',
          website: biz.website || '',
          instagram: biz.socialLinks?.instagram || '',
          fullAddress: biz.address?.fullAddress || biz.address?.city || '',
          googleMapsUrl: biz.locationCoords?.googleMapsUrl || '',
          googleReviewUrl: biz.googleReviewUrl || '',
          accentColor: prof?.branding?.accentColor || '#1b66f0',
          logoUrl: prof?.branding?.logoUrl || biz.logoUrl || '',
          coverImageUrl: prof?.branding?.coverImageUrl || '',
          ctaText: prof?.sectionsConfig?.hero?.ctaText || 'Share Your Experience',
          aboutTitle: prof?.sectionsConfig?.about?.title || 'Our Story',
          buttonText: prof?.sectionsConfig?.reviewAssistant?.buttonText || 'Write a Review',
        });
        setPlaceId(biz.googlePlaces?.placeId || '');
        setGooglePlaces(biz.googlePlaces || null);
        setExpiresAt(biz.expiresAt || activeBusiness?.expiresAt || user?.expiresAt || null);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load profile details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?._id]);

  async function save(e) {
    e.preventDefault();
    if (!activeBusiness?._id) return;
    setSaving(true);
    setNotice('');
    setError('');
    try {
      await Promise.all([
        api.put(`/api/businesses/${activeBusiness._id}`, {
          name: bizForm.name,
          tagline: bizForm.tagline,
          description: bizForm.description,
          phone: bizForm.phone,
          whatsapp: bizForm.whatsapp,
          email: bizForm.email,
          website: bizForm.website,
          logoUrl: bizForm.logoUrl,
          googleReviewUrl: bizForm.googleReviewUrl,
          'socialLinks.instagram': bizForm.instagram,
          'address.fullAddress': bizForm.fullAddress,
          'locationCoords.googleMapsUrl': bizForm.googleMapsUrl,
        }),
        api.put(`/api/profiles/business/${activeBusiness._id}`, {
          'branding.accentColor': bizForm.accentColor,
          'branding.logoUrl': bizForm.logoUrl,
          'branding.coverImageUrl': bizForm.coverImageUrl,
          'sectionsConfig.hero.title': bizForm.name,
          'sectionsConfig.hero.subtitle': bizForm.tagline,
          'sectionsConfig.hero.ctaText': bizForm.ctaText,
          'sectionsConfig.about.title': bizForm.aboutTitle,
          'sectionsConfig.about.content': bizForm.description,
          'sectionsConfig.reviewAssistant.buttonText': bizForm.buttonText,
        }),
      ]);
      await refresh();
      setNotice('Public profile updated!');
    } catch (err) {
      setError(err.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  async function syncGoogleFeed() {
    if (!activeBusiness?._id) return;
    setSyncingPlaces(true);
    setNotice('');
    setError('');
    try {
      const payload = await api.rawPost(`/api/businesses/${activeBusiness._id}/google-sync`, {
        placeId: placeId.trim(),
      });
      if (payload?.data?.googlePlaces) {
        setGooglePlaces(payload.data.googlePlaces);
        setPlaceId(payload.data.googlePlaces.placeId || placeId);
      }
      setNotice(payload?.message || 'Google rating & reviews synced!');
      await refresh();
    } catch (err) {
      setError(err.message || 'Unable to sync Google Places feed.');
    } finally {
      setSyncingPlaces(false);
    }
  }

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select a business first.</p>;
  }

  const expiryInfo = formatExpiryInfo(expiresAt || activeBusiness?.expiresAt || user?.expiresAt);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Mini-Site</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Public Profile & Branding</h1>
        </div>
        <Link href={`/p/${activeBusiness.slug}`} target="_blank">
          <Button size="sm" variant="secondary">
            View /p/{activeBusiness.slug} <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </header>

      {expiryInfo && (
        <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${expiryInfo.tone}`}>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">{expiryInfo.headline}</p>
              <p className="text-xs opacity-80">{expiryInfo.subtext}</p>
            </div>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${expiryInfo.pillTone}`}>
            {expiryInfo.pill}
          </span>
        </div>
      )}

      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
      {notice && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{notice}</p>}

      {loading ? (
        <p className="text-sm text-ink-500">Loading profile…</p>
      ) : (
        <form onSubmit={save} className="space-y-6">
          <div className="op-card grid gap-4 md:grid-cols-[160px_1fr]">
            <ImageUpload label="Business Logo" value={bizForm.logoUrl} onChange={(v) => setBizForm((p) => ({ ...p, logoUrl: v }))} aspectRatio="aspect-square" />
            <div className="space-y-3">
              <ImageUpload label="Hero Cover Banner" value={bizForm.coverImageUrl} onChange={(v) => setBizForm((p) => ({ ...p, coverImageUrl: v }))} aspectRatio="aspect-video" />
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-700">
                Brand Accent Color:
                <input type="color" value={bizForm.accentColor} onChange={(e) => setBizForm((p) => ({ ...p, accentColor: e.target.value }))} className="h-7 w-10 rounded border border-ink-200 p-0.5" />
              </label>
            </div>
          </div>

          <div className="op-card space-y-4">
            <h2 className="text-sm font-semibold text-ink-900">Business Story & Contact Actions</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-ink-700">
                Display Name
                <input className="op-input mt-1" value={bizForm.name} onChange={(e) => setBizForm((p) => ({ ...p, name: e.target.value }))} />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                Tagline
                <input className="op-input mt-1" value={bizForm.tagline} onChange={(e) => setBizForm((p) => ({ ...p, tagline: e.target.value }))} />
              </label>
            </div>
            <label className="block text-xs font-semibold text-ink-700">
              About / Description
              <textarea rows={3} className="op-input mt-1" value={bizForm.description} onChange={(e) => setBizForm((p) => ({ ...p, description: e.target.value }))} />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-ink-700">Phone<input className="op-input mt-1" value={bizForm.phone} onChange={(e) => setBizForm((p) => ({ ...p, phone: e.target.value }))} /></label>
              <label className="text-xs font-semibold text-ink-700">WhatsApp<input className="op-input mt-1" value={bizForm.whatsapp} onChange={(e) => setBizForm((p) => ({ ...p, whatsapp: e.target.value }))} /></label>
              <label className="text-xs font-semibold text-ink-700">Instagram URL<input className="op-input mt-1" value={bizForm.instagram} onChange={(e) => setBizForm((p) => ({ ...p, instagram: e.target.value }))} /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-ink-700">Full Address<input className="op-input mt-1" value={bizForm.fullAddress} onChange={(e) => setBizForm((p) => ({ ...p, fullAddress: e.target.value }))} /></label>
              <label className="text-xs font-semibold text-ink-700">Google Review URL<input className="op-input mt-1" value={bizForm.googleReviewUrl} onChange={(e) => setBizForm((p) => ({ ...p, googleReviewUrl: e.target.value }))} /></label>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" /> Save Profile Changes
              </Button>
            </div>
          </div>

          <div className="op-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                  <Star className="h-4 w-4 text-amber-500" /> Direct Google Places Sync (Live Rating &amp; Reviews Feed)
                </h2>
                <p className="mt-0.5 text-xs text-ink-500">
                  Pull live Google rating and latest top reviews onto <code className="font-mono">/p/{activeBusiness.slug}</code>.
                </p>
              </div>
              {googlePlaces?.rating && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                  ★ {Number(googlePlaces.rating).toFixed(1)} · {Number(googlePlaces.userRatingCount || 0).toLocaleString()} reviews
                </span>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="op-input flex-1 font-mono text-xs"
                value={placeId}
                onChange={(e) => setPlaceId(e.target.value)}
                placeholder="Paste Google Place ID (ChIJ...) or leave blank to auto-detect from Business Name"
              />
              <Button type="button" variant="brand" onClick={syncGoogleFeed} loading={syncingPlaces}>
                <RefreshCw className="h-4 w-4" /> Sync Google Rating &amp; Reviews
              </Button>
            </div>
            {Array.isArray(googlePlaces?.reviews) && googlePlaces.reviews.length > 0 && (
              <p className="text-xs font-medium text-emerald-700">
                Showing {googlePlaces.reviews.length} synced Google review(s) live on your public mini-site.
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
