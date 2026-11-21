'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  QrCode,
  Search,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import { Alert, CopyButton, Field, Modal, Select, Spinner, inputClass } from '@/components/admin/AdminUI.jsx';
import { BUSINESS_CATEGORIES } from '@/constants/index.js';
import { EXPIRY_PRESETS, addDaysToDateInput } from '@/lib/client/expiryPresets.js';

// The scraper returns its own vocabulary; map onto the platform categories.
const SCRAPED_CATEGORIES = {
  restaurant: 'restaurant',
  salon: 'salon',
  gym: 'gym',
  clothing: 'retail',
  jewellery: 'retail',
  clinic: 'healthcare',
  healthcare: 'healthcare',
  realestate: 'real_estate',
  hotel: 'other',
  automotive: 'professional_services',
  services: 'professional_services',
};

const CATEGORY_OPTIONS = BUSINESS_CATEGORIES.map((entry) => ({ value: entry.id, label: entry.label }));
const STEPS = ['Business', 'Owner login', 'QR / NFC'];

function toSlug(value = '') {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let pass = 'OP-';
  for (let index = 0; index < 9; index += 1) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

function cityFromAddress(fullAddress = '') {
  const parts = fullAddress.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length < 3) return '';
  return parts[parts.length - 2] || '';
}

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'restaurant',
  tagline: '',
  description: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  googleReviewUrl: '',
  fullAddress: '',
  city: '',
  state: '',
  zip: '',
  logoUrl: '',
  expiresAt: '',
  applyExpiryToOwner: true,
};

export function CreateBusinessModal({ open, onClose, onCreated }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);

  const [scrapeInput, setScrapeInput] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [scrapedNote, setScrapedNote] = useState('');

  const [ownerMode, setOwnerMode] = useState('new');
  const [owner, setOwner] = useState({ name: '', email: '', password: '' });
  const [ownerId, setOwnerId] = useState('');
  const [owners, setOwners] = useState([]);

  const [qrCode, setQrCode] = useState('');
  const [unassigned, setUnassigned] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const reset = useCallback(() => {
    setStep(1);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setScrapeInput('');
    setScrapeError('');
    setScrapedNote('');
    setOwnerMode('new');
    setOwner({ name: '', email: '', password: '' });
    setOwnerId('');
    setQrCode('');
    setSubmitting(false);
    setError('');
    setResult(null);
  }, []);

  useEffect(() => {
    if (!open) return;

    reset();

    let cancelled = false;
    (async () => {
      const [users, inventory] = await Promise.allSettled([
        api.raw('/api/admin/users'),
        api.raw('/api/admin/bulk-qr?status=unassigned&limit=12'),
      ]);
      if (cancelled) return;

      if (users.status === 'fulfilled') {
        const list = Array.isArray(users.value?.data) ? users.value.data : [];
        setOwners(list.filter((entry) => entry.role === 'business_owner' && entry.isActive !== false));
      }
      if (inventory.status === 'fulfilled') {
        setUnassigned(Array.isArray(inventory.value?.data) ? inventory.value.data : []);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, reset]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleName = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : toSlug(value),
    }));
  };

  const handleScrape = async () => {
    if (!scrapeInput.trim()) return;
    setScraping(true);
    setScrapeError('');
    setScrapedNote('');

    try {
      const response = await api.rawPost('/api/admin/scrape-google-profile', { input: scrapeInput.trim() });
      const data = response?.data || {};
      const category = SCRAPED_CATEGORIES[data.category] || 'other';

      setForm((prev) => ({
        ...prev,
        name: data.name || prev.name,
        slug: toSlug(data.slug || data.name || prev.slug),
        category,
        tagline: data.tagline || prev.tagline,
        description: data.description || prev.description,
        phone: data.phone || prev.phone,
        whatsapp: data.whatsapp || prev.whatsapp,
        email: data.email || prev.email,
        website: data.website || prev.website,
        googleReviewUrl: data.googleReviewUrl || prev.googleReviewUrl,
        fullAddress: data.fullAddress || prev.fullAddress,
        city: prev.city || cityFromAddress(data.fullAddress || ''),
        logoUrl: data.logoUrl || prev.logoUrl,
      }));
      setSlugTouched(false);
      setScrapedNote(`Filled from Google${data.name ? `: ${data.name}` : ''}. Review every field before saving.`);
    } catch (err) {
      setScrapeError(err.message || 'Could not read that Google profile.');
    } finally {
      setScraping(false);
    }
  };

  const stepOneValid = form.name.trim() && form.slug.trim();
  const ownerEmailValid = !owner.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email.trim());
  const stepTwoValid = useMemo(() => {
    if (ownerMode === 'new') {
      return owner.email.trim() && ownerEmailValid && owner.password.length >= 6;
    }
    if (ownerMode === 'existing') return Boolean(ownerId);
    return true;
  }, [ownerMode, owner, ownerEmailValid, ownerId]);

  const submit = async () => {
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        category: form.category,
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        website: form.website.trim(),
        googleReviewUrl: form.googleReviewUrl.trim(),
        logoUrl: form.logoUrl.trim(),
        expiresAt: form.expiresAt || null,
        applyExpiryToOwner: form.applyExpiryToOwner,
        address: {
          fullAddress: form.fullAddress.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          zip: form.zip.trim(),
          country: 'India',
        },
      };

      if (ownerMode === 'new') {
        payload.ownerCredentials = {
          name: owner.name.trim() || `${form.name.trim()} Owner`,
          email: owner.email.trim(),
          password: owner.password,
        };
      } else if (ownerMode === 'existing') {
        payload.ownerId = ownerId;
      }

      const response = await api.rawPost('/api/businesses', payload);
      const business = response?.data?.business;
      const ownerAccount = response?.data?.ownerAccount || null;

      let linkedCode = '';
      if (business?._id && qrCode.trim()) {
        try {
          await api.rawPost('/api/admin/bulk-qr/assign-by-code', {
            code: qrCode.trim().toLowerCase(),
            businessId: business._id,
          });
          linkedCode = qrCode.trim().toLowerCase();
        } catch (linkError) {
          setError(
            `${business.name} was created, but the QR code was not linked: ${linkError.message}. Link it later from the QR registry.`
          );
        }
      }

      setResult({ business, ownerAccount, linkedCode });
      onCreated?.();
    } catch (err) {
      setError(err.message || 'Could not create the business.');
    } finally {
      setSubmitting(false);
    }
  };

  const footer = result ? (
    <>
      <Button variant="secondary" onClick={reset}>
        Create another
      </Button>
      <Button onClick={onClose}>Done</Button>
    </>
  ) : (
    <>
      {step > 1 && (
        <Button variant="secondary" onClick={() => setStep((prev) => prev - 1)} disabled={submitting}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      )}
      {step < 3 && (
        <Button
          onClick={() => setStep((prev) => prev + 1)}
          disabled={step === 1 ? !stepOneValid : !stepTwoValid}
        >
          Continue <ArrowRight className="h-4 w-4" />
        </Button>
      )}
      {step === 3 && (
        <Button onClick={submit} disabled={submitting}>
          {submitting ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />}
          {submitting ? 'Creating...' : 'Create business'}
        </Button>
      )}
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={result ? 'Business created' : 'Create a business'}
      description={
        result
          ? 'Share the login and the printed QR code with the owner.'
          : 'Provision the tenant, its owner login and the first physical card in one pass.'
      }
      footer={footer}
    >
      {result ? (
        <div className="space-y-4">
          {error && <Alert tone="warning">{error}</Alert>}
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">{result.business?.name} is live</p>
              <p className="text-xs text-emerald-700">A public profile and the starter plan were created automatically.</p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-ink-100 bg-white p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-ink-500">Public profile</span>
              <span className="flex items-center gap-1.5 font-mono text-xs text-ink-800">
                /p/{result.business?.slug}
                <CopyButton value={`${typeof window !== 'undefined' ? window.location.origin : ''}/p/${result.business?.slug}`} />
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-ink-500">Serial</span>
              <span className="font-mono text-xs text-ink-800">{result.business?.qrPermanentId || '-'}</span>
            </div>
            {result.linkedCode && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-ink-500">Linked QR / NFC</span>
                <span className="font-mono text-xs text-emerald-700">{result.linkedCode}</span>
              </div>
            )}
          </div>

          {result.ownerAccount?.isNew && (
            <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/60 p-4">
              <p className="text-xs font-semibold text-brand-800">Owner login</p>
              <div className="flex items-center justify-between gap-3 text-xs text-ink-700">
                <span className="font-mono">{result.ownerAccount.email}</span>
                <CopyButton value={result.ownerAccount.email} />
              </div>
              <div className="flex items-center justify-between gap-3 text-xs text-ink-700">
                <span className="font-mono">{result.ownerAccount.tempPassword}</span>
                <CopyButton value={result.ownerAccount.tempPassword} />
              </div>
              <p className="text-[11px] leading-relaxed text-ink-500">
                Ye password sirf ab dikh raha hai. Owner se login ke baad Settings me change karwa lena.
              </p>
            </div>
          )}

          {result.ownerAccount?.isExisting && (
            <p className="rounded-xl border border-ink-100 bg-ink-50 px-4 py-3 text-xs text-ink-600">
              Attached to the existing account {result.ownerAccount.email}.
            </p>
          )}

          <a
            href={`/p/${result.business?.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            Open public profile <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            {STEPS.map((label, index) => {
              const number = index + 1;
              const active = step === number;
              const done = step > number;
              return (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                      active
                        ? 'bg-ink-900 text-white'
                        : done
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-ink-100 text-ink-400'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : number}
                  </span>
                  <span className={`text-xs font-semibold ${active ? 'text-ink-900' : 'text-ink-400'}`}>{label}</span>
                  {number < STEPS.length && <span className="hidden h-px flex-1 bg-ink-100 sm:block" />}
                </div>
              );
            })}
          </div>

          {error && <Alert tone={error.includes('was created') ? 'warning' : 'error'}>{error}</Alert>}

          {step === 1 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                  <Sparkles className="h-3.5 w-3.5" /> Auto-fill from Google
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    value={scrapeInput}
                    onChange={(event) => setScrapeInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleScrape();
                      }
                    }}
                    placeholder="Google Maps link or 'Business name, City'"
                    className={inputClass}
                  />
                  <Button
                    variant="secondary"
                    onClick={handleScrape}
                    disabled={scraping || !scrapeInput.trim()}
                    className="shrink-0"
                  >
                    {scraping ? <Spinner /> : <Search className="h-4 w-4" />}
                    {scraping ? 'Reading...' : 'Fetch'}
                  </Button>
                </div>
                {scrapeError && <p className="mt-2 text-[11px] font-medium text-rose-600">{scrapeError}</p>}
                {scrapedNote && <p className="mt-2 text-[11px] font-medium text-emerald-700">{scrapedNote}</p>}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Business name *">
                  <input value={form.name} onChange={(event) => handleName(event.target.value)} className={inputClass} placeholder="The Green Bowl" />
                </Field>
                <Field label="Public URL slug *" hint={`Profile opens at /p/${form.slug || 'your-slug'}`}>
                  <input
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      update({ slug: toSlug(event.target.value) });
                    }}
                    className={`${inputClass} font-mono`}
                    placeholder="the-green-bowl"
                  />
                </Field>
                <Field label="Category">
                  <Select
                    value={form.category}
                    onChange={(event) => update({ category: event.target.value })}
                    options={CATEGORY_OPTIONS}
                    className="w-full"
                  />
                </Field>
                <Field label="Tagline">
                  <input value={form.tagline} onChange={(event) => update({ tagline: event.target.value })} className={inputClass} placeholder="Artisanal flavours & warm hospitality" />
                </Field>
                <Field label="Phone">
                  <input value={form.phone} onChange={(event) => update({ phone: event.target.value })} className={inputClass} placeholder="+91 98765 43210" />
                </Field>
                <Field label="WhatsApp" hint="With country code, e.g. 919876543210">
                  <input value={form.whatsapp} onChange={(event) => update({ whatsapp: event.target.value })} className={inputClass} />
                </Field>
                <Field label="Website">
                  <input value={form.website} onChange={(event) => update({ website: event.target.value })} className={inputClass} placeholder="https://" />
                </Field>
                <Field label="Google review link" hint="Powers the 5-star redirect for scans">
                  <input value={form.googleReviewUrl} onChange={(event) => update({ googleReviewUrl: event.target.value })} className={inputClass} placeholder="https://g.page/r/.../review" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Address">
                    <input value={form.fullAddress} onChange={(event) => update({ fullAddress: event.target.value })} className={inputClass} placeholder="Shop 4, 12th Main, Indiranagar" />
                  </Field>
                </div>
                <Field label="City">
                  <input value={form.city} onChange={(event) => update({ city: event.target.value })} className={inputClass} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="State">
                    <input value={form.state} onChange={(event) => update({ state: event.target.value })} className={inputClass} />
                  </Field>
                  <Field label="PIN">
                    <input value={form.zip} onChange={(event) => update({ zip: event.target.value })} className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Logo URL" hint="Optional. Google fetch usually fills this.">
                    <input value={form.logoUrl} onChange={(event) => update({ logoUrl: event.target.value })} className={inputClass} placeholder="https://" />
                  </Field>
                </div>
                <div className="sm:col-span-2 rounded-xl border border-ink-100 bg-ink-50/70 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-800">Plan / Access Expiration Date</span>
                    <div className="flex flex-wrap gap-1">
                      {EXPIRY_PRESETS.map((preset) => (
                        <button
                          key={preset.days}
                          type="button"
                          onClick={() => update({ expiresAt: addDaysToDateInput(preset.days) })}
                          className="rounded border border-ink-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
                        >
                          {preset.label}
                        </button>
                      ))}
                      {form.expiresAt && (
                        <button
                          type="button"
                          onClick={() => update({ expiresAt: '' })}
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                        >
                          Never
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="date"
                      value={form.expiresAt}
                      onChange={(event) => update({ expiresAt: event.target.value })}
                      className={`${inputClass} max-w-[190px] bg-white`}
                    />
                    <label className="flex items-center gap-1.5 text-[11px] text-ink-600">
                      <input
                        type="checkbox"
                        checked={form.applyExpiryToOwner}
                        onChange={(event) => update({ applyExpiryToOwner: event.target.checked })}
                        className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600"
                      />
                      Apply expiry to new owner account
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { value: 'new', label: 'New owner login', icon: UserPlus },
                  { value: 'existing', label: 'Existing account', icon: KeyRound },
                  { value: 'admin', label: 'Admin managed', icon: Building2 },
                ].map((option) => {
                  const Icon = option.icon;
                  const active = ownerMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setOwnerMode(option.value)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                        active
                          ? 'border-brand-400 bg-brand-50 text-brand-800 ring-2 ring-brand-100'
                          : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {ownerMode === 'new' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Owner name">
                    <input
                      value={owner.name}
                      onChange={(event) => setOwner((prev) => ({ ...prev, name: event.target.value }))}
                      className={inputClass}
                      placeholder={form.name ? `${form.name} Owner` : 'Owner name'}
                    />
                  </Field>
                  <Field label="Owner email *">
                    <input
                      value={owner.email}
                      onChange={(event) => setOwner((prev) => ({ ...prev, email: event.target.value }))}
                      className={inputClass}
                      placeholder="owner@business.com"
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Temporary password *" hint="Minimum 6 characters. Share it once, owner can change it later.">
                      <div className="flex gap-2">
                        <input
                          value={owner.password}
                          onChange={(event) => setOwner((prev) => ({ ...prev, password: event.target.value }))}
                          className={`${inputClass} font-mono`}
                          placeholder="At least 6 characters"
                        />
                        <Button
                          variant="secondary"
                          className="shrink-0"
                          onClick={() =>
                            setOwner((prev) => ({
                              ...prev,
                              password: generatePassword(),
                              email: prev.email || form.email,
                              name: prev.name || `${form.name} Owner`,
                            }))
                          }
                        >
                          Generate
                        </Button>
                      </div>
                    </Field>
                    {owner.password && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                        <span className="font-mono">{owner.password}</span>
                        <CopyButton value={owner.password} />
                      </p>
                    )}
                  </div>
                </div>
              )}

              {ownerMode === 'existing' && (
                <div className="space-y-2">
                  <Field label="Owner account *">
                    <Select
                      value={ownerId}
                      onChange={(event) => setOwnerId(event.target.value)}
                      options={[
                        { value: '', label: owners.length ? 'Select an owner account' : 'No business owner accounts yet' },
                        ...owners.map((entry) => ({ value: entry._id, label: `${entry.name} - ${entry.email}` })),
                      ]}
                      className="w-full"
                    />
                  </Field>
                  <p className="text-[11px] leading-relaxed text-ink-500">
                    Naya account chahiye? "New owner login" select karo, ya Accounts page se pehle account banao.
                  </p>
                </div>
              )}

              {ownerMode === 'admin' && (
                <div className="rounded-xl border border-ink-100 bg-ink-50 px-4 py-3 text-xs leading-relaxed text-ink-600">
                  The business stays attached to your admin account. The owner can be added later from Accounts, and
                  you can still hand over the profile any time.
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-ink-100 bg-white p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-900">{form.name || 'Untitled business'}</p>
                    <p className="text-xs text-ink-500">
                      /p/{form.slug || 'slug'} - {CATEGORY_OPTIONS.find((entry) => entry.value === form.category)?.label}
                    </p>
                  </div>
                  <div className="text-right text-xs text-ink-500">
                    <p>{ownerMode === 'new' ? owner.email || 'Owner login pending' : ownerMode === 'existing' ? 'Existing owner attached' : 'Admin managed'}</p>
                    <p>{form.phone || 'No phone yet'}</p>
                  </div>
                </div>
              </div>

              <Field label="Printed QR / NFC code" hint="Optional. Paste the code printed on the card, or pick from inventory below.">
                <input
                  value={qrCode}
                  onChange={(event) => setQrCode(event.target.value.trim().toLowerCase())}
                  className={`${inputClass} font-mono`}
                  placeholder="qr_xxxxxxxx or nfc_..."
                />
              </Field>

              {unassigned.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-ink-700">Unassigned inventory</p>
                  <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-ink-100 bg-ink-50/60 p-2">
                    {unassigned.map((asset) => (
                      <button
                        key={asset._id || asset.code}
                        type="button"
                        onClick={() => setQrCode(asset.code)}
                        className={`rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
                          qrCode === asset.code
                            ? 'border-emerald-500 bg-emerald-600 text-white'
                            : 'border-ink-200 bg-white text-ink-700 hover:border-emerald-300 hover:bg-emerald-50'
                        }`}
                      >
                        {asset.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
                <QrCode className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Linking the code changes the card's permanent destination to this business. A wrong code can be
                  re-assigned later from the QR &amp; NFC registry.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default CreateBusinessModal;
