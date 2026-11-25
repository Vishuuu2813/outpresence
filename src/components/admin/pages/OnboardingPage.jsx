'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Bot,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Languages,
  Monitor,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  Rocket,
  Save,
  Search,
  Smartphone,
  Sparkles,
  Tablet,
  Tags,
  Trash2,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { ImageUpload } from '@/components/ui/ImageUpload.jsx';
import { Alert, CopyButton, Field, Modal, Panel, PanelHeader, Spinner, inputClass } from '@/components/admin/AdminUI.jsx';
import { CURATED_CATEGORY_BANNERS, generate1200x630BrandedBanner } from '@/lib/client/bannerGenerator.js';
import { EXPIRY_PRESETS, addDaysToDateInput, toDateInputValue } from '@/lib/client/expiryPresets.js';
import {
  AVAILABLE_TEMPLATE_TOKENS,
  DEFAULT_THEME_TEMPLATES,
  compileThemeHtml,
  generateAiPrompt,
} from '@/lib/client/themeTemplates.js';
import { BUSINESS_CATEGORIES, generateProfileKeywords } from '@/lib/utils/reviewKeywordsDatabase.js';

function slugify(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function generateStrongPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let pass = '';
  for (let i = 0; i < 10; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
  return pass;
}

function buildBusinessLoginEmail(bizName = '') {
  const handle = String(bizName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return `${handle || 'business'}@outpresence.com`;
}

const ROUTING_MODES = [
  { id: 'smart_review', label: 'Smart Mini-Site + AI', desc: 'Full business profile & 1-click AI Google review flow' },
  { id: 'direct_google', label: 'Direct Google Review', desc: 'Skip mini-site & jump straight to Google review box' },
  { id: 'whatsapp', label: 'WhatsApp Direct Chat', desc: 'Route scan directly to WhatsApp business chat' },
  { id: 'custom', label: 'Custom Destination URL', desc: 'Redirect scan to any external menu, booking, or site' },
];

export function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editBusinessId = searchParams.get('businessId') || '';
  const isEditMode = Boolean(editBusinessId);
  const { refresh, setActiveBusiness } = useAuth();

  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [scrapeInput, setScrapeInput] = useState('');
  const [bannerBusy, setBannerBusy] = useState(false);
  const [showPresetBanners, setShowPresetBanners] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'restaurant',
    tagline: '',
    description: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    instagram: '',
    fullAddress: '',
    city: '',
    state: '',
    googleMapsUrl: '',
    googleReviewUrl: '',
    qrRedirectMode: 'smart_review',
    customRedirectUrl: '',
    qrPermanentId: '',
    logoUrl: '',
    coverImageUrl: '',
    accentColor: '#1b66f0',
    expiresAt: '',
    applyExpiryToOwner: true,
  });

  // Review Engine Rules
  const [reviewSettings, setReviewSettings] = useState({
    languages: ['hinglish', 'english', 'hindi'],
    defaultLanguage: 'hinglish',
    rotationDays: 14,
    maxWords: 50,
  });

  // SEO Keywords
  const [keywords, setKeywords] = useState([]);
  const [kwSearch, setKwSearch] = useState('');
  const [newKw, setNewKw] = useState('');
  const [showAllKw, setShowAllKw] = useState(false);
  const [bulkKwOpen, setBulkKwOpen] = useState(false);
  const [bulkKwText, setBulkKwText] = useState('');

  // Owner Credentials (Create Mode)
  const [createOwner, setCreateOwner] = useState(true);
  const [owner, setOwner] = useState({ name: '', email: '', password: '' });
  const [ownerManualEdit, setOwnerManualEdit] = useState(false);
  const [showOwnerPass, setShowOwnerPass] = useState(false);

  const handleCreateLoginDetails = useCallback(
    ({ regeneratePassword = true, bizNameOverride } = {}) => {
      const bizName = (bizNameOverride ?? form.name ?? '').trim();
      setCreateOwner(true);
      setOwnerManualEdit(false);
      setOwner((prev) => ({
        name: bizName || prev.name || 'Business Owner',
        email: buildBusinessLoginEmail(bizName),
        password: regeneratePassword || !prev.password ? generateStrongPassword() : prev.password,
      }));
    },
    [form.name]
  );

  // Custom HTML / CSS / JS Studio
  const [isCustomDesign, setIsCustomDesign] = useState(true);
  const [selectedThemeId, setSelectedThemeId] = useState(DEFAULT_THEME_TEMPLATES[0].id);
  const [htmlTemplate, setHtmlTemplate] = useState(DEFAULT_THEME_TEMPLATES[0].html);
  const [cssStyles, setCssStyles] = useState(DEFAULT_THEME_TEMPLATES[0].css);
  const [jsScript, setJsScript] = useState(DEFAULT_THEME_TEMPLATES[0].js || '');
  const [codeTab, setCodeTab] = useState('html');
  const [previewDevice, setPreviewDevice] = useState('mobile'); // 'desktop' | 'tablet' | 'mobile'
  const [aiPromptModalOpen, setAiPromptModalOpen] = useState(false);
  const [reviewTriggerToast, setReviewTriggerToast] = useState(false);

  // Handoff Modal
  const [handoffData, setHandoffData] = useState(null);
  const [copiedBundle, setCopiedBundle] = useState(false);

  useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === 'FUSERANK_OPEN_REVIEW_MODAL' || t === 'FUSEONE_OPEN_REVIEW_MODAL' || t === 'OUTPRESENCE_OPEN_REVIEW_MODAL') {
        setReviewTriggerToast(true);
        setTimeout(() => setReviewTriggerToast(false), 3500);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Load existing business in Edit mode
  useEffect(() => {
    if (!editBusinessId) return undefined;
    let cancelled = false;
    setLoadingInitial(true);
    setError('');

    Promise.all([
      api.get(`/api/businesses/${editBusinessId}`, { fresh: true }),
      api.get(`/api/profiles/business/${editBusinessId}`, { fresh: true }).catch(() => null),
    ])
      .then(([biz, prof]) => {
        if (cancelled || !biz) return;
        setSlugTouched(true);
        setForm({
          name: biz.name || '',
          slug: biz.slug || '',
          category: biz.category || 'restaurant',
          tagline: biz.tagline || '',
          description: biz.description || '',
          phone: biz.phone || '',
          whatsapp: biz.whatsapp || '',
          email: biz.email || '',
          website: biz.website || '',
          instagram: biz.socialLinks?.instagram || '',
          fullAddress: biz.address?.fullAddress || [biz.address?.street, biz.address?.city, biz.address?.state].filter(Boolean).join(', ') || '',
          city: biz.address?.city || '',
          state: biz.address?.state || '',
          googleMapsUrl: biz.locationCoords?.googleMapsUrl || '',
          googleReviewUrl: biz.googleReviewUrl || '',
          qrRedirectMode: biz.qrRedirectMode || 'smart_review',
          customRedirectUrl: biz.customRedirectUrl || '',
          qrPermanentId: biz.qrPermanentId || '',
          logoUrl: prof?.branding?.logoUrl || biz.logoUrl || '',
          coverImageUrl: prof?.branding?.coverImageUrl || '',
          accentColor: prof?.branding?.accentColor || '#1b66f0',
          expiresAt: toDateInputValue(biz.expiresAt),
          applyExpiryToOwner: true,
        });

        setKeywords(Array.isArray(biz.reviewKeywords) ? biz.reviewKeywords : []);
        if (biz.reviewSettings) {
          setReviewSettings({
            languages: biz.reviewSettings.languages?.length ? biz.reviewSettings.languages : ['hinglish', 'english', 'hindi'],
            defaultLanguage: biz.reviewSettings.defaultLanguage || 'hinglish',
            rotationDays: biz.reviewSettings.rotationDays || 14,
            maxWords: biz.reviewSettings.maxWords || 50,
          });
        }

        if (prof?.customDesign) {
          setIsCustomDesign(Boolean(prof.customDesign.isCustom));
          if (prof.customDesign.htmlTemplate) setHtmlTemplate(prof.customDesign.htmlTemplate);
          if (prof.customDesign.cssStyles) setCssStyles(prof.customDesign.cssStyles);
          if (prof.customDesign.jsScript !== undefined) setJsScript(prof.customDesign.jsScript || '');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load business profile for editing.');
      })
      .finally(() => {
        if (!cancelled) setLoadingInitial(false);
      });

    return () => {
      cancelled = true;
    };
  }, [editBusinessId]);

  const updateField = useCallback(
    (key, value) => {
      setForm((prev) => {
        const next = { ...prev, [key]: value };
        if (key === 'name' && !slugTouched && !isEditMode) {
          next.slug = slugify(value);
        }
        return next;
      });
      if (key === 'name' && !isEditMode && createOwner && !ownerManualEdit) {
        const trimmed = String(value || '').trim();
        setOwner((prev) => ({
          name: trimmed,
          email: trimmed ? buildBusinessLoginEmail(trimmed) : '',
          password: trimmed ? prev.password || generateStrongPassword() : prev.password,
        }));
      }
    },
    [slugTouched, isEditMode, createOwner, ownerManualEdit]
  );

  async function runScrape(customInput) {
    const query = (customInput ?? scrapeInput).trim();
    if (!query) return;
    setScraping(true);
    setError('');
    setNotice('');

    try {
      const data = await api.post('/api/admin/scrape-google-profile', { input: query });
      if (!data) throw new Error('No business metadata returned');

      const inferredCity = data.city || '';
      const fullAddr = data.fullAddress || '';

      setForm((prev) => ({
        ...prev,
        name: data.name || prev.name,
        slug: !isEditMode && !slugTouched && data.name ? slugify(data.name) : prev.slug,
        category: data.category || prev.category,
        tagline: data.tagline || prev.tagline,
        description: data.description || prev.description,
        phone: data.phone || prev.phone,
        whatsapp: data.whatsapp || data.phone?.replace(/[^0-9]/g, '') || prev.whatsapp,
        website: data.website || prev.website,
        email: data.email || prev.email,
        fullAddress: fullAddr || prev.fullAddress,
        city: inferredCity || prev.city,
        googleMapsUrl: data.googleMapsUrl || prev.googleMapsUrl,
        googleReviewUrl: data.googleReviewUrl || prev.googleReviewUrl,
        logoUrl: data.logoUrl || prev.logoUrl,
        coverImageUrl: data.coverImageUrl || prev.coverImageUrl,
      }));

      const autoKws = generateProfileKeywords({
        name: data.name || form.name,
        category: data.category || form.category,
        fullAddress: fullAddr,
        description: data.description || '',
        tagline: data.tagline || '',
        website: data.website || '',
      });
      setKeywords(autoKws);
      if (!isEditMode && createOwner && !ownerManualEdit && data.name) {
        handleCreateLoginDetails({ regeneratePassword: false, bizNameOverride: data.name });
      }
      setNotice(`Synced profile details & generated ${autoKws.length} SEO review keywords for "${data.name}".`);
    } catch (err) {
      setError(err.message || 'Could not extract details from Google Maps link.');
    } finally {
      setScraping(false);
    }
  }

  async function pickNextFreeQr() {
    try {
      const payload = await api.raw('/api/admin/bulk-qr?status=unassigned&limit=10', { fresh: true });
      const first = payload?.data?.[0];
      if (!first) {
        setError('No unassigned QR codes in the pool right now. Generate a batch first.');
        return;
      }
      updateField('qrPermanentId', first.code);
      setNotice(`Picked unassigned physical asset: ${first.code}`);
    } catch (err) {
      setError(err.message || 'Unable to query free QR pool.');
    }
  }

  async function autoGenerateBanner() {
    setBannerBusy(true);
    setError('');
    try {
      const dataUrl = await generate1200x630BrandedBanner({
        name: form.name || 'OutPresence Business',
        category: form.category,
        tagline: form.tagline,
        phone: form.phone,
        website: form.website,
        fullAddress: form.fullAddress,
        accentColor: form.accentColor,
        logoUrl: form.logoUrl,
      });
      if (!dataUrl) throw new Error('Canvas banner generation failed');
      const uploaded = await api.uploadBase64(dataUrl, `banner_${form.slug || 'biz'}.png`).catch(() => null);
      updateField('coverImageUrl', uploaded?.relativePath || uploaded?.fullUrl || uploaded?.url || dataUrl);
      setNotice('Generated 1200x630 studio hero banner.');
    } catch (err) {
      setError(err.message || 'Could not generate branded banner.');
    } finally {
      setBannerBusy(false);
    }
  }

  function regenerateKeywords() {
    const generated = generateProfileKeywords({
      name: form.name,
      category: form.category,
      fullAddress: form.fullAddress || form.city,
      description: form.description,
      tagline: form.tagline,
      website: form.website,
    });
    setKeywords(generated);
    setNotice(`Generated ${generated.length} Google SEO review keywords.`);
  }

  function toggleLanguage(lang) {
    setReviewSettings((prev) => {
      const exists = prev.languages.includes(lang);
      const next = exists ? prev.languages.filter((l) => l !== lang) : [...prev.languages, lang];
      if (!next.length) return prev;
      return {
        ...prev,
        languages: next,
        defaultLanguage: next.includes(prev.defaultLanguage) ? prev.defaultLanguage : next[0],
      };
    });
  }

  const filteredKeywords = useMemo(() => {
    const q = kwSearch.trim().toLowerCase();
    const list = q ? keywords.filter((k) => k.toLowerCase().includes(q)) : keywords;
    return showAllKw ? list : list.slice(0, 30);
  }, [keywords, kwSearch, showAllKw]);

  const previewHtml = useMemo(() => {
    return compileThemeHtml({
      htmlTemplate,
      cssStyles,
      jsScript,
      business: {
        name: form.name,
        slug: form.slug,
        category: form.category,
        tagline: form.tagline,
        description: form.description,
        phone: form.phone,
        whatsapp: form.whatsapp,
        website: form.website,
        email: form.email,
        googleReviewUrl: form.googleReviewUrl,
        logoUrl: form.logoUrl,
        address: { fullAddress: form.fullAddress, city: form.city },
        locationCoords: { googleMapsUrl: form.googleMapsUrl },
        socialLinks: { instagram: form.instagram },
      },
      profile: {
        branding: {
          logoUrl: form.logoUrl,
          coverImageUrl: form.coverImageUrl,
          accentColor: form.accentColor,
        },
      },
    });
  }, [htmlTemplate, cssStyles, jsScript, form]);

  const aiDesignPrompt = useMemo(
    () =>
      generateAiPrompt({
        name: form.name,
        category: form.category,
        tagline: form.tagline,
        description: form.description,
        phone: form.phone,
        whatsapp: form.whatsapp,
        fullAddress: form.fullAddress,
        googleMapsUrl: form.googleMapsUrl,
        googleReviewUrl: form.googleReviewUrl,
        website: form.website,
        email: form.email,
        instagram: form.instagram,
      }),
    [form]
  );

  async function handleSave(event) {
    event?.preventDefault();
    if (!form.name.trim()) {
      setError('Business name is required.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');

    const businessPayload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      category: form.category,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      logoUrl: form.logoUrl,
      googleReviewUrl: form.googleReviewUrl.trim(),
      qrRedirectMode: form.qrRedirectMode,
      customRedirectUrl: form.customRedirectUrl.trim(),
      qrPermanentId: form.qrPermanentId.trim() || undefined,
      address: {
        fullAddress: form.fullAddress.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
      },
      locationCoords: {
        googleMapsUrl: form.googleMapsUrl.trim(),
      },
      socialLinks: {
        instagram: form.instagram.trim(),
      },
      reviewKeywords: keywords,
      reviewSettings,
      expiresAt: form.expiresAt || null,
      applyExpiryToOwner: form.applyExpiryToOwner,
    };

    const profileUpdates = {
      branding: {
        accentColor: form.accentColor,
        logoUrl: form.logoUrl,
        coverImageUrl: form.coverImageUrl,
      },
      customDesign: {
        isCustom: isCustomDesign,
        htmlTemplate: isCustomDesign ? htmlTemplate : '',
        cssStyles: isCustomDesign ? cssStyles : '',
        jsScript: isCustomDesign ? jsScript : '',
      },
    };

    try {
      if (isEditMode) {
        const updatedBiz = await api.put(`/api/businesses/${editBusinessId}`, businessPayload);
        await api.put(`/api/profiles/business/${editBusinessId}`, profileUpdates);
        if (updatedBiz) setActiveBusiness(updatedBiz);
        await refresh();
        setNotice(`Saved all changes for "${businessPayload.name}" and published to /p/${updatedBiz?.slug || businessPayload.slug}.`);
      } else {
        const payload = {
          ...businessPayload,
          ...profileUpdates,
          ...(createOwner && owner.email.trim() && owner.password.trim()
            ? {
                ownerCredentials: {
                  name: owner.name.trim() || `${form.name.trim()} Owner`,
                  email: owner.email.trim(),
                  password: owner.password,
                },
              }
            : {}),
        };

        const res = await api.post('/api/businesses', payload);
        const createdBiz = res?.business || res;
        if (createdBiz?._id) {
          await api.put(`/api/profiles/business/${createdBiz._id}`, profileUpdates).catch(() => {});
          setActiveBusiness(createdBiz);
        }
        await refresh();

        setHandoffData({
          business: createdBiz,
          ownerAccount: res?.ownerAccount || null,
          ownerEmail: owner.email.trim(),
          ownerPassword: owner.password,
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to save business profile.');
    } finally {
      setSaving(false);
    }
  }

  const presetList = CURATED_CATEGORY_BANNERS[form.category] || CURATED_CATEGORY_BANNERS.restaurant;

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-sm text-ink-500">
        <Spinner className="h-5 w-5 text-brand-600" /> Loading business configuration...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col gap-4 border-b border-ink-100 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/businesses" className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Businesses
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-[28px]">
            {isEditMode ? `Edit: ${form.name || 'Business'}` : 'Onboard Business & Mini-Site Studio'}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Configure Google review SEO keywords, dynamic QR/NFC scan routing, brand banners, and custom HTML/CSS themes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditMode && form.slug && (
            <Link href={`/p/${form.slug}`} target="_blank">
              <Button variant="secondary">
                <ExternalLink className="h-4 w-4" /> View Mini-Site
              </Button>
            </Link>
          )}
          <Button variant="brand" onClick={handleSave} loading={saving}>
            {isEditMode ? <Save className="h-4 w-4" /> : <Rocket className="h-4 w-4" />}
            {isEditMode ? 'Save Changes' : 'Publish Business'}
          </Button>
        </div>
      </div>

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      {/* 1. Google Business Scraper Banner */}
      <Panel className="border-brand-200 bg-gradient-to-r from-brand-50/70 via-white to-indigo-50/60">
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow">
                <Wand2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink-900">1-Click Google Business Profile Auto-Fill</h2>
                <p className="text-xs text-ink-500">
                  Paste a Google Maps share link or search business name + city to auto-fill contact info, images & 100+ SEO keywords.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-ink-400">Quick Try:</span>
              {['Ghar Jameen Jaipur', 'The Green Bowl Bengaluru', 'Taj Hotels Mumbai'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setScrapeInput(sample);
                    runScrape(sample);
                  }}
                  className="rounded-full border border-ink-200 bg-white px-2.5 py-0.5 font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={scrapeInput}
              onChange={(e) => setScrapeInput(e.target.value)}
              placeholder="Paste https://maps.app.goo.gl/... or type Business Name & City"
              className={`${inputClass} flex-1 bg-white`}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), runScrape())}
            />
            <Button type="button" variant="brand" onClick={() => runScrape()} loading={scraping} disabled={!scrapeInput.trim()}>
              <Sparkles className="h-4 w-4" /> Auto-Fill Details
            </Button>
          </div>
        </div>
      </Panel>

      {/* Main Two-Column Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Identity & Contact Info */}
        <Panel>
          <PanelHeader icon={Globe} title="Business Identity & Contacts" description="Used across public profile, QR stands & AI review prompts" />
          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Business Name *">
                <input
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="The Green Bowl"
                />
              </Field>
              <Field label="Public URL Slug *">
                <input
                  className={`${inputClass} font-mono text-xs`}
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    updateField('slug', slugify(e.target.value));
                  }}
                  placeholder="the-green-bowl"
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Business Category">
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tagline / Subtitle">
                <input
                  className={inputClass}
                  value={form.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  placeholder="Artisanal Organic Bowls & Smoothies"
                />
              </Field>
            </div>

            <Field label="About Description">
              <textarea
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Tell customers what makes your business special..."
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Calling Phone">
                <input className={inputClass} value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="+91 98765 43210" />
              </Field>
              <Field label="WhatsApp Number">
                <input className={inputClass} value={form.whatsapp} onChange={(e) => updateField('whatsapp', e.target.value)} placeholder="919876543210" />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Email">
                <input type="email" className={inputClass} value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="hello@biz.com" />
              </Field>
              <Field label="Website">
                <input className={inputClass} value={form.website} onChange={(e) => updateField('website', e.target.value)} placeholder="https://..." />
              </Field>
              <Field label="Instagram">
                <input className={inputClass} value={form.instagram} onChange={(e) => updateField('instagram', e.target.value)} placeholder="https://instagram.com/..." />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label="Full Street Address">
                  <input className={inputClass} value={form.fullAddress} onChange={(e) => updateField('fullAddress', e.target.value)} placeholder="Vaishali Nagar, Jaipur, Rajasthan" />
                </Field>
              </div>
              <Field label="City">
                <input className={inputClass} value={form.city} onChange={(e) => updateField('city', e.target.value)} placeholder="Jaipur" />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Google Maps Directions URL">
                <input className={inputClass} value={form.googleMapsUrl} onChange={(e) => updateField('googleMapsUrl', e.target.value)} placeholder="https://maps.google.com/..." />
              </Field>
              <Field label="Google Review Direct URL">
                <input className={inputClass} value={form.googleReviewUrl} onChange={(e) => updateField('googleReviewUrl', e.target.value)} placeholder="https://g.page/r/.../review" />
              </Field>
            </div>

            <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-800">Business Plan / Access Expiration Date</span>
                <div className="flex flex-wrap gap-1">
                  {EXPIRY_PRESETS.map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() => updateField('expiresAt', addDaysToDateInput(preset.days))}
                      className="rounded-md border border-ink-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
                    >
                      {preset.label}
                    </button>
                  ))}
                  {form.expiresAt && (
                    <button
                      type="button"
                      onClick={() => updateField('expiresAt', '')}
                      className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Never
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="date"
                  className={`${inputClass} max-w-[210px] bg-white`}
                  value={form.expiresAt}
                  onChange={(e) => updateField('expiresAt', e.target.value)}
                />
                {!isEditMode && (
                  <label className="flex items-center gap-2 text-xs text-ink-600">
                    <input
                      type="checkbox"
                      checked={form.applyExpiryToOwner}
                      onChange={(e) => updateField('applyExpiryToOwner', e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600"
                    />
                    Also set same expiry on owner login account
                  </label>
                )}
              </div>
              <p className="text-[11px] text-ink-400">
                Leave empty for no expiration. Also syncs the business subscription period end date.
              </p>
            </div>
          </div>
        </Panel>

        {/* Right Column: Visual Media, Routing & Owner Credentials */}
        <div className="space-y-6">
          <Panel>
            <PanelHeader icon={ImageIcon} title="Brand Logo, Accent & 1200x630 Cover Banner" />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-[205px_1fr]">
                <ImageUpload
                  label="Logo (500x500)"
                  value={form.logoUrl}
                  onChange={(v) => updateField('logoUrl', v)}
                  aspectRatio="aspect-square"
                />
                <div className="space-y-3">
                  <ImageUpload
                    label="Cover Banner (1200x630)"
                    value={form.coverImageUrl}
                    onChange={(v) => updateField('coverImageUrl', v)}
                    aspectRatio="aspect-video"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" size="sm" variant="secondary" onClick={autoGenerateBanner} loading={bannerBusy}>
                      <Sparkles className="h-3.5 w-3.5" /> Auto-Generate 1200x630 Banner
                    </Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setShowPresetBanners((p) => !p)}>
                      <Palette className="h-3.5 w-3.5" /> Curated Banners
                    </Button>
                    <label className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                      Accent:
                      <input
                        type="color"
                        value={form.accentColor}
                        onChange={(e) => updateField('accentColor', e.target.value)}
                        className="h-7 w-9 cursor-pointer rounded border border-ink-200 bg-white p-0.5"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {showPresetBanners && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-ink-100 bg-ink-50/70 p-3 sm:grid-cols-3">
                  {presetList.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        updateField('coverImageUrl', preset.url);
                        setShowPresetBanners(false);
                      }}
                      className="group overflow-hidden rounded-lg border border-ink-200 bg-white text-left transition hover:border-brand-500"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preset.url} alt={preset.label} className="h-16 w-full object-cover" />
                      <p className="truncate px-2 py-1 text-[10px] font-semibold text-ink-700">{preset.label}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHeader icon={QrCode} title="Dynamic QR & NFC Scan Routing" description="Change where printed QR stands redirect in real time" />
            <div className="space-y-4 p-5">
              <div className="grid gap-2 sm:grid-cols-2">
                {ROUTING_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateField('qrRedirectMode', mode.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      form.qrRedirectMode === mode.id
                        ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100'
                        : 'border-ink-200 bg-white hover:border-ink-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-ink-900">{mode.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-500">{mode.desc}</p>
                  </button>
                ))}
              </div>

              {form.qrRedirectMode === 'custom' && (
                <Field label="Custom Destination URL">
                  <input
                    className={inputClass}
                    value={form.customRedirectUrl}
                    onChange={(e) => updateField('customRedirectUrl', e.target.value)}
                    placeholder="https://menu.yourrestaurant.com"
                  />
                </Field>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-700">Physical QR / NFC Permanent ID</span>
                  <button type="button" onClick={pickNextFreeQr} className="text-xs font-semibold text-brand-700 hover:underline">
                    Pick Next Free QR
                  </button>
                </div>
                <input
                  className={`${inputClass} font-mono`}
                  value={form.qrPermanentId}
                  onChange={(e) => updateField('qrPermanentId', e.target.value)}
                  placeholder="Auto-generated if left blank, or bind qr_..."
                />
              </div>
            </div>
          </Panel>

          {!isEditMode && (
            <Panel>
              <PanelHeader
                icon={UserPlus}
                title="Client Owner Credentials"
                description="Provision portal login for the business owner"
                actions={
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="brand"
                      onClick={() => handleCreateLoginDetails({ regeneratePassword: true })}
                    >
                      <Wand2 className="h-3.5 w-3.5" /> Create Login Details
                    </Button>
                    <label className="flex items-center gap-2 text-xs font-semibold text-ink-700">
                      <input type="checkbox" checked={createOwner} onChange={(e) => setCreateOwner(e.target.checked)} className="h-4 w-4 rounded border-ink-300 text-brand-600" />
                      Enable Owner Login
                    </label>
                  </div>
                }
              />
              {createOwner && (
                <form autoComplete="off" onSubmit={(e) => e.preventDefault()} className="space-y-3 p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Owner Name">
                      <input
                        className={inputClass}
                        value={owner.name}
                        onChange={(e) => {
                          setOwnerManualEdit(true);
                          setOwner((p) => ({ ...p, name: e.target.value }));
                        }}
                        placeholder={form.name.trim() || 'Business Name'}
                      />
                    </Field>
                    <Field label="Owner Email">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="email"
                          autoComplete="username"
                          className={inputClass}
                          value={owner.email}
                          onChange={(e) => {
                            setOwnerManualEdit(true);
                            setOwner((p) => ({ ...p, email: e.target.value }));
                          }}
                          placeholder={buildBusinessLoginEmail(form.name)}
                        />
                        {owner.email && <CopyButton value={owner.email} />}
                      </div>
                    </Field>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink-700">Temporary Password</span>
                      <button
                        type="button"
                        onClick={() => setOwner((p) => ({ ...p, password: generateStrongPassword() }))}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                      >
                        <KeyRound className="h-3 w-3" /> Generate Strong Password
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type={showOwnerPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`${inputClass} font-mono`}
                        value={owner.password}
                        onChange={(e) => setOwner((p) => ({ ...p, password: e.target.value }))}
                        placeholder="Min 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOwnerPass((s) => !s)}
                        className="rounded-xl border border-ink-200 p-2 text-ink-500 hover:bg-ink-50"
                      >
                        {showOwnerPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      {owner.password && <CopyButton value={owner.password} />}
                    </div>
                  </div>
                </form>
              )}
            </Panel>
          )}
        </div>
      </div>

      {/* AI Review Engine & Keywords Manager */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader icon={Languages} title="AI Review Engine & Multi-Language Rules" description="Control anti-duplication & tone for generated Google reviews" />
          <div className="space-y-4 p-5">
            <div>
              <p className="mb-2 text-xs font-semibold text-ink-700">Allowed Visitor Review Languages</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'hinglish', label: 'Hinglish (Hindi + English)' },
                  { id: 'english', label: 'English' },
                  { id: 'hindi', label: 'Hindi (हिन्दी)' },
                ].map((lang) => {
                  const checked = reviewSettings.languages.includes(lang.id);
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => toggleLanguage(lang.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        checked ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-ink-200 bg-white text-ink-500'
                      }`}
                    >
                      {checked ? '✓ ' : ''}
                      {lang.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Default Language">
                <select
                  className={inputClass}
                  value={reviewSettings.defaultLanguage}
                  onChange={(e) => setReviewSettings((p) => ({ ...p, defaultLanguage: e.target.value }))}
                >
                  {reviewSettings.languages.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Anti-Duplicate Cooldown (Days)">
                <input
                  type="number"
                  min={1}
                  max={90}
                  className={inputClass}
                  value={reviewSettings.rotationDays}
                  onChange={(e) => setReviewSettings((p) => ({ ...p, rotationDays: Number(e.target.value) || 14 }))}
                />
              </Field>
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-ink-700">Max Words ({reviewSettings.maxWords}w)</span>
                <div className="flex gap-1.5">
                  {[35, 50, 75].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setReviewSettings((p) => ({ ...p, maxWords: w }))}
                      className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${
                        reviewSettings.maxWords === w
                          ? 'border-ink-900 bg-ink-900 text-white'
                          : 'border-ink-200 bg-white text-ink-600 hover:bg-ink-50'
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            icon={Tags}
            title={`Google Review SEO Keywords (${keywords.length})`}
            description="Injected naturally into AI review drafts to rank higher in Google Maps"
            actions={
              <div className="flex items-center gap-1.5">
                <Button type="button" size="sm" variant="secondary" onClick={regenerateKeywords}>
                  <RefreshCw className="h-3.5 w-3.5" /> Generate
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setBulkKwText(keywords.join(', '));
                    setBulkKwOpen(true);
                  }}
                >
                  Bulk Edit
                </Button>
              </div>
            }
          />
          <div className="space-y-3 p-5">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
                <input
                  className={`${inputClass} pl-8`}
                  value={kwSearch}
                  onChange={(e) => setKwSearch(e.target.value)}
                  placeholder="Filter keywords..."
                />
              </div>
              <div className="flex gap-1.5">
                <input
                  className={`${inputClass} w-44`}
                  value={newKw}
                  onChange={(e) => setNewKw(e.target.value)}
                  placeholder="Add keyword..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newKw.trim()) {
                      e.preventDefault();
                      setKeywords((p) => Array.from(new Set([newKw.trim(), ...p])));
                      setNewKw('');
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (!newKw.trim()) return;
                    setKeywords((p) => Array.from(new Set([newKw.trim(), ...p])));
                    setNewKw('');
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-ink-100 bg-ink-50/40 p-2.5">
              {filteredKeywords.length === 0 ? (
                <p className="py-4 text-center text-xs text-ink-400 w-full">
                  No keywords yet — click Generate to synthesize 100+ local SEO phrases.
                </p>
              ) : (
                filteredKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-700"
                  >
                    #{kw}
                    <button
                      type="button"
                      onClick={() => setKeywords((p) => p.filter((k) => k !== kw))}
                      className="text-ink-400 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
            {keywords.length > 30 && (
              <button type="button" onClick={() => setShowAllKw((s) => !s)} className="text-xs font-semibold text-brand-700 hover:underline">
                {showAllKw ? 'Show Less (30)' : `Show All ${keywords.length} Keywords`}
              </button>
            )}
          </div>
        </Panel>
      </div>

      {/* Custom HTML / CSS / JS Studio */}
      <Panel>
        <PanelHeader
          icon={Code2}
          title="Public Mini-Site Theme & Custom HTML/CSS/JS Studio"
          description="Use one of 4 crafted theme presets or paste full custom HTML/CSS with dynamic {{tokens}}"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-800">
                <input
                  type="checkbox"
                  checked={isCustomDesign}
                  onChange={(e) => setIsCustomDesign(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600"
                />
                Enable Custom HTML Mini-Site
              </label>
              <Button type="button" size="sm" variant="secondary" onClick={() => setAiPromptModalOpen(true)}>
                <Bot className="h-3.5 w-3.5" /> AI Prompt Generator
              </Button>
            </div>
          }
        />

        {isCustomDesign && (
          <div className="space-y-4 p-5">
            {/* Starter Theme Selector */}
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {DEFAULT_THEME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setSelectedThemeId(tpl.id);
                    setHtmlTemplate(tpl.html);
                    setCssStyles(tpl.css);
                    setJsScript(tpl.js || '');
                  }}
                  className={`rounded-xl border p-3 text-left transition ${
                    selectedThemeId === tpl.id
                      ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-100'
                      : 'border-ink-200 bg-white hover:border-ink-300'
                  }`}
                >
                  <p className="text-xs font-bold text-ink-900">{tpl.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-500">{tpl.description}</p>
                </button>
              ))}
            </div>

            {/* Dynamic Tokens Bar */}
            <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Click any token to insert into active editor tab ({codeTab.toUpperCase()})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_TEMPLATE_TOKENS.map((t) => (
                  <button
                    key={t.token}
                    type="button"
                    title={`${t.desc} (e.g. ${t.example})`}
                    onClick={() => {
                      if (codeTab === 'html') setHtmlTemplate((p) => `${p}\n${t.token}`);
                      else if (codeTab === 'css') setCssStyles((p) => `${p}\n/* ${t.token} */`);
                      else setJsScript((p) => `${p}\n// ${t.token}`);
                    }}
                    className="rounded-md border border-ink-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
                  >
                    {t.token}
                  </button>
                ))}
              </div>
            </div>

            {/* Split Code + Sandboxed Live Preview */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-800 bg-[#0F172A]">
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                  <div className="flex gap-1">
                    {[
                      { id: 'html', label: 'HTML Template' },
                      { id: 'css', label: 'CSS Styles' },
                      { id: 'js', label: 'JavaScript' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCodeTab(tab.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          codeTab === tab.id ? 'bg-brand-600 text-white' : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <CopyButton
                    value={codeTab === 'html' ? htmlTemplate : codeTab === 'css' ? cssStyles : jsScript}
                    className="text-white/70 hover:bg-white/10 hover:text-white"
                  />
                </div>
                <textarea
                  value={codeTab === 'html' ? htmlTemplate : codeTab === 'css' ? cssStyles : jsScript}
                  onChange={(e) => {
                    if (codeTab === 'html') setHtmlTemplate(e.target.value);
                    else if (codeTab === 'css') setCssStyles(e.target.value);
                    else setJsScript(e.target.value);
                  }}
                  spellCheck={false}
                  className="h-[460px] w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-ink-100">
                <div className="flex items-center justify-between border-b border-ink-200 bg-white px-3 py-2">
                  <span className="text-xs font-semibold text-ink-700">Live Sandboxed Preview</span>
                  <div className="flex items-center gap-1">
                    {[
                      { id: 'mobile', icon: Smartphone, label: 'Mobile (390px)' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet (768px)' },
                      { id: 'desktop', icon: Monitor, label: 'Desktop' },
                    ].map((dev) => {
                      const Icon = dev.icon;
                      return (
                        <button
                          key={dev.id}
                          type="button"
                          onClick={() => setPreviewDevice(dev.id)}
                          title={dev.label}
                          className={`rounded-lg p-1.5 transition ${
                            previewDevice === dev.id ? 'bg-ink-900 text-white' : 'text-ink-500 hover:bg-ink-100'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {reviewTriggerToast && (
                  <div className="bg-emerald-600 px-3 py-1.5 text-center text-xs font-bold text-white">
                    ✓ AI Review Modal Triggered via Review Assistant Button!
                  </div>
                )}

                <div className="flex flex-1 justify-center overflow-auto p-3">
                  <iframe
                    title="Mini-Site Live Preview"
                    srcDoc={previewHtml}
                    sandbox="allow-scripts allow-popups allow-forms"
                    className="h-[440px] rounded-xl border border-ink-200 bg-white shadow-sm transition-all"
                    style={{
                      width:
                        previewDevice === 'mobile'
                          ? '390px'
                          : previewDevice === 'tablet'
                          ? '768px'
                          : '100%',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Panel>

      {/* Bulk Edit Keywords Modal */}
      <Modal
        open={bulkKwOpen}
        onClose={() => setBulkKwOpen(false)}
        wide
        title="Bulk Edit SEO Review Keywords"
        description="Paste comma or newline-separated keywords to inject into AI review suggestions."
        footer={
          <>
            <Button variant="secondary" onClick={() => setBulkKwOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                const parsed = Array.from(
                  new Set(
                    bulkKwText
                      .split(/[,\n]/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                );
                setKeywords(parsed);
                setBulkKwOpen(false);
              }}
            >
              Apply {bulkKwText.split(/[,\n]/).filter((s) => s.trim()).length} Keywords
            </Button>
          </>
        }
      >
        <textarea
          rows={10}
          className={`${inputClass} font-mono text-xs`}
          value={bulkKwText}
          onChange={(e) => setBulkKwText(e.target.value)}
        />
      </Modal>

      {/* AI Prompt Generator Modal */}
      <Modal
        open={aiPromptModalOpen}
        onClose={() => setAiPromptModalOpen(false)}
        wide
        title="AI Mini-Site Prompt Generator (ChatGPT / Claude)"
        description="Copy this prompt, paste into ChatGPT or Claude, and paste the output HTML/CSS back into the studio editors."
        footer={
          <>
            <CopyButton value={aiDesignPrompt} label="Copy Full Prompt" className="border border-ink-200 px-3 py-1.5" />
            <Button variant="brand" onClick={() => setAiPromptModalOpen(false)}>
              Done
            </Button>
          </>
        }
      >
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-ink-200 bg-ink-50 p-4 font-mono text-xs text-ink-800">
          {aiDesignPrompt}
        </pre>
      </Modal>

      {/* Post-Publish Handoff Modal */}
      <Modal
        open={Boolean(handoffData)}
        onClose={() => {
          setHandoffData(null);
          router.push('/admin/businesses');
        }}
        title="Business Published & Live!"
        description="Share these access details with your client or jump directly into Card Studio."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                const biz = handoffData?.business;
                setHandoffData(null);
                router.push(`/admin/studio?businessId=${biz?._id}`);
              }}
            >
              <Palette className="h-4 w-4" /> Open Card Studio
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setHandoffData(null);
                router.push('/admin/businesses');
              }}
            >
              Done
            </Button>
          </>
        }
      >
        {handoffData && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-ink-100 bg-ink-50 p-3">
              <p className="font-semibold text-ink-500">Public Mini-Site</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="font-mono text-sm font-bold text-ink-900">/p/{handoffData.business?.slug}</code>
                <Link href={`/p/${handoffData.business?.slug}`} target="_blank" className="font-semibold text-brand-700 hover:underline">
                  Open <ExternalLink className="inline h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-ink-100 bg-ink-50 p-3">
              <p className="font-semibold text-ink-500">On-Site Standee Pairing Business ID</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="font-mono text-sm font-bold text-ink-900">
                  {handoffData.business?.businessCode || handoffData.business?.slug}
                </code>
                <CopyButton value={handoffData.business?.businessCode || handoffData.business?.slug} />
              </div>
            </div>

            {handoffData.ownerEmail && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                <p className="font-bold">Client Dashboard Login</p>
                <p className="mt-1">Email: <strong>{handoffData.ownerEmail}</strong></p>
                <p>Password: <code className="font-mono font-bold">{handoffData.ownerPassword}</code></p>
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={async () => {
                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                const text = [
                  `Business: ${handoffData.business?.name}`,
                  `Public Mini-Site: ${origin}/p/${handoffData.business?.slug}`,
                  `QR Pairing ID: ${handoffData.business?.businessCode || handoffData.business?.slug}`,
                  handoffData.ownerEmail ? `Dashboard Login: ${origin}/login` : '',
                  handoffData.ownerEmail ? `Email: ${handoffData.ownerEmail}` : '',
                  handoffData.ownerPassword ? `Password: ${handoffData.ownerPassword}` : '',
                ]
                  .filter(Boolean)
                  .join('\n');
                await navigator.clipboard.writeText(text).catch(() => {});
                setCopiedBundle(true);
                setTimeout(() => setCopiedBundle(false), 2000);
              }}
            >
              {copiedBundle ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copiedBundle ? 'Copied Handoff Bundle!' : 'Copy Client Handoff Details'}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
