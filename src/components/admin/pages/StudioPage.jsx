'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Image as ImageIcon, Search, Sparkles, Wand2 } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  CopyButton,
  EmptyState,
  Field,
  PageHeader,
  Panel,
  PanelHeader,
  Select,
  Spinner,
  inputClass,
} from '@/components/admin/AdminUI.jsx';

const FORMATS = [
  { value: '4x6_acrylic_stand', label: '4 x 6 acrylic stand' },
  { value: 'pvc_card', label: 'CR80 PVC card' },
];

const VARIATIONS = [
  { value: '0', label: 'Variation 1' },
  { value: '1', label: 'Variation 2' },
  { value: '2', label: 'Variation 3' },
  { value: '3', label: 'Variation 4' },
];

const PROMPT_LABELS = {
  dalle: 'DALL-E',
  imagen: 'Imagen / Gemini',
  midjourney: 'Midjourney',
  negative: 'Negative prompt',
};

export function StudioPage() {
  const [businesses, setBusinesses] = useState([]);
  const [businessId, setBusinessId] = useState('');
  const [format, setFormat] = useState('4x6_acrylic_stand');
  const [variationIndex, setVariationIndex] = useState('0');
  const [customPrompt, setCustomPrompt] = useState('');

  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [promptResult, setPromptResult] = useState(null);
  const [imageResult, setImageResult] = useState(null);

  const [scrapeInput, setScrapeInput] = useState('');
  const [scrapeResult, setScrapeResult] = useState(null);

  useEffect(() => {
    api
      .raw('/api/businesses')
      .then((payload) => {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        setBusinesses(list);
        if (list[0]) setBusinessId(list[0]._id);
      })
      .catch(() => setBusinesses([]));
  }, []);

  const selectedBusiness = businesses.find((business) => business._id === businessId);

  const generatePrompt = useCallback(async () => {
    if (!businessId) return;
    setBusy('prompt');
    setError('');
    setNotice('');
    setPromptResult(null);

    try {
      const payload = await api.rawPost('/api/admin/ai-generate-prompt', { businessId, format });
      setPromptResult(payload?.data || null);
      setNotice('Prompt set generated.');
    } catch (err) {
      setError(err.message || 'Unable to generate prompts.');
    } finally {
      setBusy('');
    }
  }, [businessId, format]);

  const generateArtwork = useCallback(async () => {
    if (!businessId) return;
    setBusy('image');
    setError('');
    setNotice('');
    setImageResult(null);

    try {
      const payload = await api.rawPost('/api/admin/generate-stand-image', {
        businessId,
        customPrompt: customPrompt.trim() || undefined,
        variationIndex: Number(variationIndex),
      });
      const data = payload?.data || null;
      setImageResult(data);
      if (data?.apiError) setError(`Artwork generated with a fallback: ${data.apiError}`);
      else setNotice('Artwork rendered with the QR overlay baked in.');
    } catch (err) {
      setError(err.message || 'Unable to render the artwork. Check AI provider keys in Settings.');
    } finally {
      setBusy('');
    }
  }, [businessId, customPrompt, variationIndex]);

  const scrape = useCallback(async () => {
    if (!scrapeInput.trim()) return;
    setBusy('scrape');
    setError('');
    setNotice('');
    setScrapeResult(null);

    try {
      const payload = await api.rawPost('/api/admin/scrape-google-profile', { input: scrapeInput.trim() });
      setScrapeResult(payload?.data && typeof payload.data === 'object' ? payload.data : payload);
      setNotice('Profile details extracted.');
    } catch (err) {
      setError(err.message || 'Unable to scrape this profile.');
    } finally {
      setBusy('');
    }
  }, [scrapeInput]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Creative"
        title="Card studio"
        description="Turn a business profile into a print-ready stand or card: write the prompt, render the artwork, bake the QR."
        actions={
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm font-medium text-ink-600 shadow-card transition hover:bg-ink-50"
          >
            Provider keys <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-2">
          <Panel>
            <PanelHeader icon={Sparkles} title="Artwork inputs" description="What the generator works from" />
            <div className="space-y-4 px-5 py-5">
              <Field label="Business">
                <Select
                  value={businessId}
                  onChange={(event) => setBusinessId(event.target.value)}
                  options={
                    businesses.length
                      ? businesses.map((business) => ({ value: business._id, label: business.name }))
                      : [{ value: '', label: 'No businesses yet' }]
                  }
                  className="w-full"
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Format">
                  <Select
                    value={format}
                    onChange={(event) => setFormat(event.target.value)}
                    options={FORMATS}
                    className="w-full"
                  />
                </Field>
                <Field label="Variation">
                  <Select
                    value={variationIndex}
                    onChange={(event) => setVariationIndex(event.target.value)}
                    options={VARIATIONS}
                    className="w-full"
                  />
                </Field>
              </div>

              <Field
                label="Custom prompt"
                hint="Leave blank to let the studio derive the scene from the business category."
              >
                <textarea
                  rows={4}
                  className={`${inputClass} resize-y`}
                  value={customPrompt}
                  onChange={(event) => setCustomPrompt(event.target.value)}
                  placeholder="Flat 2D print-ready stand insert, warm daylight, blank logo circle..."
                />
              </Field>

              <div className="flex flex-wrap gap-2 border-t border-ink-100 pt-4">
                <Button variant="secondary" onClick={generatePrompt} loading={busy === 'prompt'} disabled={!businessId}>
                  <Wand2 className="h-4 w-4" /> Write prompts
                </Button>
                <Button variant="brand" onClick={generateArtwork} loading={busy === 'image'} disabled={!businessId}>
                  <ImageIcon className="h-4 w-4" /> Render artwork
                </Button>
              </div>

              {selectedBusiness && (
                <p className="text-[11px] leading-relaxed text-ink-400">
                  Target: <span className="font-medium text-ink-600">{selectedBusiness.name}</span> ·{' '}
                  {selectedBusiness.qrPermanentId || 'no QR code assigned yet'}
                </p>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHeader icon={Search} title="Scrape Google profile" description="Prefill details from a Maps link or name" />
            <div className="space-y-3 px-5 py-4">
              <input
                className={inputClass}
                value={scrapeInput}
                onChange={(event) => setScrapeInput(event.target.value)}
                placeholder="https://maps.app.goo.gl/... or business name"
              />
              <Button variant="secondary" onClick={scrape} loading={busy === 'scrape'} disabled={!scrapeInput.trim()} className="w-full">
                <Search className="h-4 w-4" /> Extract details
              </Button>
            </div>
          </Panel>
        </div>

        <div className="space-y-6 xl:col-span-3">
          <Panel>
            <PanelHeader
              icon={ImageIcon}
              title="Artwork preview"
              description={imageResult?.styleName || 'Rendered stand with QR overlay'}
            />
            {busy === 'image' ? (
              <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-ink-500">
                <Spinner className="h-6 w-6 text-brand-600" />
                Painting the artwork - this can take up to a minute.
              </div>
            ) : imageResult ? (
              <div className="grid gap-4 px-5 py-5 sm:grid-cols-[1fr_240px]">
                <div className="overflow-hidden rounded-xl border border-ink-100 bg-ink-50">
                  <img
                    src={imageResult.bakedImageUrl || imageResult.imageUrl}
                    alt={`Artwork for ${selectedBusiness?.name || 'business'}`}
                    className="h-auto w-full object-contain"
                  />
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Headline</p>
                    <p className="mt-1 text-sm font-semibold text-ink-900">{imageResult.quote || '-'}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-ink-500">{imageResult.highlights || ''}</p>
                  </div>
                  <dl className="space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-400">Provider</dt>
                      <dd className="font-semibold text-ink-800">{imageResult.providerUsed || 'fallback'}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-400">Sample</dt>
                      <dd className="font-semibold text-ink-800">{imageResult.isSample ? 'Yes' : 'No'}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-400">Variation</dt>
                      <dd className="font-semibold text-ink-800">{(imageResult.variationIndex ?? 0) + 1}</dd>
                    </div>
                  </dl>
                  {imageResult.bakedImageUrl && (
                    <a
                      href={imageResult.bakedImageUrl}
                      download
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-ink-800"
                    >
                      <Copy className="h-3.5 w-3.5" /> Download artwork
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={ImageIcon}
                title="Nothing rendered yet"
                description="Pick a business and hit Render artwork. The QR overlay is composited automatically after generation."
              />
            )}
          </Panel>

          {promptResult && (
            <Panel>
              <PanelHeader
                icon={Wand2}
                title="Prompt set"
                description={`${promptResult.businessName || 'Business'} · ${promptResult.format || format}`}
              />
              <div className="space-y-3 px-5 py-4">
                {Object.entries(promptResult.prompts || {}).map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-ink-100 bg-ink-50/40 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500">
                        {PROMPT_LABELS[key] || key}
                      </p>
                      <div className="flex items-center gap-1">
                        <CopyButton value={value} label="Copy" />
                        {key !== 'negative' && (
                          <button
                            type="button"
                            onClick={() => setCustomPrompt(value)}
                            className="rounded-lg px-1.5 py-1 text-[11px] font-medium text-brand-700 transition hover:bg-brand-50"
                          >
                            Use
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 max-h-24 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-ink-600">
                      {value}
                    </p>
                  </div>
                ))}

                {promptResult.analysis && (
                  <dl className="grid gap-2 rounded-xl border border-ink-100 p-3 text-[11px] sm:grid-cols-2">
                    {Object.entries(promptResult.analysis).map(([key, value]) => (
                      <div key={key}>
                        <dt className="font-semibold uppercase tracking-[0.1em] text-ink-400">{key}</dt>
                        <dd className="mt-0.5 leading-relaxed text-ink-600">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </Panel>
          )}

          {scrapeResult && (
            <Panel>
              <PanelHeader icon={Search} title="Scraped profile" description="Copy these into the business profile" />
              <div className="space-y-3 px-5 py-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    ['Name', scrapeResult.name || scrapeResult.businessName],
                    ['Phone', scrapeResult.phone],
                    ['Website', scrapeResult.websiteUrl || scrapeResult.website],
                    ['Review link', scrapeResult.googleReviewUrl || scrapeResult.googleMapsUrl],
                    ['Category', scrapeResult.category],
                    ['Address', scrapeResult.fullAddress || scrapeResult.address],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-ink-100 bg-ink-50/50 px-3 py-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">{label}</p>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p className="truncate text-[11px] text-ink-700">{String(value)}</p>
                          <CopyButton value={String(value)} />
                        </div>
                      </div>
                    ))}
                </div>
                <details className="rounded-xl border border-ink-100 bg-white">
                  <summary className="cursor-pointer px-3 py-2 text-[11px] font-medium text-ink-500">Full payload</summary>
                  <pre className="max-h-64 overflow-auto border-t border-ink-100 p-3 text-[10px] leading-relaxed text-ink-600">
                    {JSON.stringify(scrapeResult, null, 2)}
                  </pre>
                </details>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
