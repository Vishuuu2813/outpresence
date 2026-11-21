'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Save } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { ImageUpload } from '@/components/ui/ImageUpload.jsx';

export default function DashboardProfilePage() {
  const { activeBusiness, refresh } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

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

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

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
        </form>
      )}
    </div>
  );
}
