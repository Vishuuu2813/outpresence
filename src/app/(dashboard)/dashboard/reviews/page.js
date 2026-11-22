'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Info,
  MessageSquare,
  RefreshCw,
  Save,
  Sparkles,
  Star,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Badge } from '@/components/ui/Badge.jsx';

const TONE_OPTIONS = [
  { id: 'warm', label: 'Warm & Grateful' },
  { id: 'empathetic', label: 'Empathetic Apology' },
  { id: 'professional', label: 'Executive Polite' },
  { id: 'hinglish', label: 'Hinglish Friendly' },
];

export default function DashboardReviewsPage() {
  const { activeBusiness, refresh } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [googlePlaces, setGooglePlaces] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingPlaces, setSyncingPlaces] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Guest Review Draft Settings
  const [settings, setSettings] = useState({
    languages: ['hinglish', 'english', 'hindi'],
    defaultLanguage: 'hinglish',
    rotationDays: 14,
    maxWords: 50,
  });

  // Owner AI Reply Assistant State
  const [replyInput, setReplyInput] = useState({
    reviewerName: '',
    rating: 5,
    reviewText: '',
    tone: 'warm',
    language: 'english',
    source: 'manual',
    externalReviewId: '',
  });
  const [generatingReply, setGeneratingReply] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  // Auto-Reply Settings
  const [replySettings, setReplySettings] = useState({
    autoReplyEnabled: false,
    autoReplyMinStars: 4,
    defaultTone: 'warm',
    defaultLanguage: 'english',
    brandSignature: '',
  });
  const [savingAutoReply, setSavingAutoReply] = useState(false);

  const loadAll = useCallback(async () => {
    if (!activeBusiness?._id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [draftsRes, repliesRes] = await Promise.all([
        api.raw(`/api/reviews/business/${activeBusiness._id}?limit=30`, { fresh: true }),
        api.raw(`/api/reviews/replies/${activeBusiness._id}?limit=30`, { fresh: true }).catch(() => null),
      ]);
      setDrafts(Array.isArray(draftsRes?.data) ? draftsRes.data : []);
      const replyPayload = repliesRes?.data || {};
      setReplies(Array.isArray(replyPayload.replies) ? replyPayload.replies : []);
      setGooglePlaces(replyPayload.googlePlaces || null);
      if (replyPayload.replySettings) {
        setReplySettings({
          autoReplyEnabled: Boolean(replyPayload.replySettings.autoReplyEnabled),
          autoReplyMinStars: Number(replyPayload.replySettings.autoReplyMinStars) || 4,
          defaultTone: replyPayload.replySettings.defaultTone || 'warm',
          defaultLanguage: replyPayload.replySettings.defaultLanguage || 'english',
          brandSignature: replyPayload.replySettings.brandSignature || '',
        });
      }
    } catch {
      setDrafts([]);
    } finally {
      setLoading(false);
    }
  }, [activeBusiness?._id]);

  useEffect(() => {
    if (activeBusiness?.reviewSettings) {
      setSettings({
        languages: activeBusiness.reviewSettings.languages?.length
          ? activeBusiness.reviewSettings.languages
          : ['hinglish', 'english', 'hindi'],
        defaultLanguage: activeBusiness.reviewSettings.defaultLanguage || 'hinglish',
        rotationDays: activeBusiness.reviewSettings.rotationDays || 14,
        maxWords: activeBusiness.reviewSettings.maxWords || 50,
      });
    }
    loadAll();
  }, [activeBusiness, loadAll]);

  function toggleLang(id) {
    setSettings((prev) => {
      const exists = prev.languages.includes(id);
      const next = exists ? prev.languages.filter((l) => l !== id) : [...prev.languages, id];
      if (!next.length) return prev;
      return {
        ...prev,
        languages: next,
        defaultLanguage: next.includes(prev.defaultLanguage) ? prev.defaultLanguage : next[0],
      };
    });
  }

  async function saveSettings() {
    if (!activeBusiness?._id) return;
    setSaving(true);
    setNotice('');
    setError('');
    try {
      await api.put(`/api/businesses/${activeBusiness._id}`, { reviewSettings: settings });
      await refresh();
      setNotice('AI Review Engine settings saved!');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function saveAutoReplySettings() {
    if (!activeBusiness?._id) return;
    setSavingAutoReply(true);
    setNotice('');
    setError('');
    try {
      await api.put(`/api/reviews/replies/${activeBusiness._id}`, replySettings);
      setNotice('Auto-reply preferences saved.');
    } catch (err) {
      setError(err.message || 'Unable to save auto-reply settings.');
    } finally {
      setSavingAutoReply(false);
    }
  }

  async function syncGoogleReviewsNow() {
    if (!activeBusiness?._id) return;
    setSyncingPlaces(true);
    setNotice('');
    setError('');
    try {
      const payload = await api.rawPost(`/api/businesses/${activeBusiness._id}/google-sync`, {});
      setNotice(payload?.message || 'Synced Google reviews.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not sync Google reviews.');
    } finally {
      setSyncingPlaces(false);
    }
  }

  async function generateReply(overrideInput = null) {
    if (!activeBusiness?._id) return;
    const payload = overrideInput || replyInput;
    if (!payload.reviewText?.trim()) {
      setError('Paste or choose a customer review first.');
      return;
    }

    setGeneratingReply(true);
    setError('');
    setNotice('');
    try {
      const res = await api.rawPost(`/api/reviews/replies/${activeBusiness._id}/generate`, payload);
      if (res?.data) {
        setReplies((prev) => [res.data, ...prev]);
        setNotice('Empathetic AI reply drafted cleanly below!');
        if (!overrideInput) {
          setReplyInput((prev) => ({ ...prev, reviewerName: '', reviewText: '', externalReviewId: '', source: 'manual' }));
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to generate AI reply.');
    } finally {
      setGeneratingReply(false);
    }
  }

  async function copyReply(reply) {
    await navigator.clipboard.writeText(reply.generatedReply).catch(() => {});
    setCopiedId(reply._id);
    setTimeout(() => setCopiedId(''), 1800);
    await api
      .raw(`/api/reviews/replies/${activeBusiness._id}/${reply._id}`, {
        method: 'PATCH',
        body: { status: 'copied' },
      })
      .catch(() => {});
    setReplies((prev) => prev.map((r) => (r._id === reply._id ? { ...r, status: 'copied' } : r)));
  }

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">AI Reputation Suite</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Reviews, AI Replies &amp; Engine Rules</h1>
          <p className="mt-1 text-sm text-ink-500">
            Generate 1-click empathetic owner replies to positive or critical Google reviews and tune guest drafting for {activeBusiness.name}.
          </p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={syncGoogleReviewsNow} loading={syncingPlaces}>
          <RefreshCw className="h-3.5 w-3.5" /> Sync Google Reviews
        </Button>
      </header>

      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
      {notice && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{notice}</p>}

      {/* 1. AI Reply Assistant for Owners + Auto-Reply Rules */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section className="op-card space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <Bot className="h-4 w-4 text-brand-600" /> 1-Click AI Reply Assistant for Owners
            </h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
              Works for 1★–5★
            </span>
          </div>

          {Array.isArray(googlePlaces?.reviews) && googlePlaces.reviews.length > 0 && (
            <div className="space-y-2 rounded-xl border border-ink-100 bg-ink-50/70 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Latest Synced Google Reviews — Click to 1-Click Reply
              </p>
              <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {googlePlaces.reviews.map((rev, idx) => (
                  <div key={`${rev.authorName}-${idx}`} className="flex flex-col gap-2 rounded-lg border border-ink-200 bg-white p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink-900">
                        {rev.authorName} · <span className="text-amber-500">{'★'.repeat(Math.max(1, Math.min(5, Number(rev.rating) || 5)))}</span>
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={generatingReply}
                        onClick={() =>
                          generateReply({
                            reviewerName: rev.authorName,
                            rating: rev.rating,
                            reviewText: rev.text || `${rev.rating}-star rating`,
                            tone: Number(rev.rating) <= 3 ? 'empathetic' : replyInput.tone,
                            language: replyInput.language,
                            source: 'google_sync',
                            externalReviewId: rev.googleReviewName || `${rev.authorName}-${idx}`,
                          })
                        }
                      >
                        <Sparkles className="h-3 w-3 text-brand-600" /> 1-Click AI Reply
                      </Button>
                    </div>
                    {rev.text && <p className="line-clamp-2 text-[11px] text-ink-600">{rev.text}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-700">
              Customer Name
              <input
                className="op-input mt-1"
                value={replyInput.reviewerName}
                onChange={(e) => setReplyInput((p) => ({ ...p, reviewerName: e.target.value }))}
                placeholder="e.g. Ananya Verma"
              />
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Star Rating
              <select
                className="op-input mt-1"
                value={replyInput.rating}
                onChange={(e) => {
                  const stars = Number(e.target.value);
                  setReplyInput((p) => ({
                    ...p,
                    rating: stars,
                    tone: stars <= 3 ? 'empathetic' : p.tone === 'empathetic' ? 'warm' : p.tone,
                  }));
                }}
              >
                {[5, 4, 3, 2, 1].map((s) => (
                  <option key={s} value={s}>
                    {'★'.repeat(s)} ({s} Star{s > 1 ? 's' : ''})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-ink-700">
            Paste Customer Review Comment
            <textarea
              rows={3}
              className="op-input mt-1"
              value={replyInput.reviewText}
              onChange={(e) => setReplyInput((p) => ({ ...p, reviewText: e.target.value }))}
              placeholder="Paste any positive or negative review from Google Maps..."
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-700">
              Reply Tone
              <select
                className="op-input mt-1"
                value={replyInput.tone}
                onChange={(e) => setReplyInput((p) => ({ ...p, tone: e.target.value }))}
              >
                {TONE_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Reply Language
              <select
                className="op-input mt-1"
                value={replyInput.language}
                onChange={(e) => setReplyInput((p) => ({ ...p, language: e.target.value }))}
              >
                <option value="english">English</option>
                <option value="hinglish">Hinglish</option>
                <option value="hindi">Hindi</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="brand" onClick={() => generateReply()} loading={generatingReply}>
              <Sparkles className="h-4 w-4" /> Generate Empathetic Reply
            </Button>
          </div>
        </section>

        {/* Auto-Reply Rules + Google API Honesty Panel */}
        <section className="op-card space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Star className="h-4 w-4 text-amber-500" /> Auto-Reply Automation Rules
          </h2>

          <label className="flex items-start gap-2.5 rounded-xl border border-ink-100 bg-ink-50 p-3 text-xs">
            <input
              type="checkbox"
              checked={replySettings.autoReplyEnabled}
              onChange={(e) => setReplySettings((p) => ({ ...p, autoReplyEnabled: e.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded text-brand-600"
            />
            <span>
              <strong className="block text-ink-900">Auto-Draft Replies When New Reviews Sync</strong>
              <span className="mt-0.5 block text-[11px] text-ink-500">
                Automatically prepares ready-to-post AI replies in your queue whenever new Google reviews are detected during sync.
              </span>
            </span>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-700">
              Auto-Draft Minimum Stars
              <select
                className="op-input mt-1"
                value={replySettings.autoReplyMinStars}
                onChange={(e) => setReplySettings((p) => ({ ...p, autoReplyMinStars: Number(e.target.value) }))}
              >
                <option value={5}>5 Stars Only</option>
                <option value={4}>4★ &amp; 5★ Positive</option>
                <option value={1}>All Reviews (1★–5★)</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Brand Signature
              <input
                className="op-input mt-1"
                value={replySettings.brandSignature}
                onChange={(e) => setReplySettings((p) => ({ ...p, brandSignature: e.target.value }))}
                placeholder={`— Team ${activeBusiness.name}`}
              />
            </label>
          </div>

          <div className="rounded-xl border border-brand-100 bg-brand-50/70 p-3 text-[11px] leading-relaxed text-ink-700">
            <p className="flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
              <span>
                <strong>About Auto-Posting directly to Google Maps:</strong> Google Places API only reads reviews. Automatic live posting on Google requires connecting a verified <strong>Google Business Profile (GBP) OAuth</strong> app (<code className="font-mono">mybusiness.googleapis.com</code>). Until GBP OAuth is connected, Auto-Draft queues replies here for 1-click copy &amp; paste.
              </span>
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={saveAutoReplySettings} loading={savingAutoReply}>
              <Save className="h-3.5 w-3.5" /> Save Automation Rules
            </Button>
          </div>
        </section>
      </div>

      {/* Generated Owner Replies History */}
      {replies.length > 0 && (
        <section className="op-card space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Bot className="h-4 w-4 text-brand-600" /> AI Reply Queue &amp; History ({replies.length})
          </h2>
          <ul className="divide-y divide-ink-100">
            {replies.map((r) => (
              <li key={r._id} className="space-y-2 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink-900">{r.reviewerName}</span>
                    <span className="text-amber-500">{'★'.repeat(r.rating || 5)}</span>
                    <Badge tone={r.status === 'copied' ? 'green' : 'neutral'}>{r.status}</Badge>
                  </div>
                  <Button type="button" size="sm" variant="secondary" onClick={() => copyReply(r)}>
                    {copiedId === r._id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === r._id ? 'Copied!' : 'Copy Reply'}
                  </Button>
                </div>
                <p className="rounded-lg bg-ink-50 px-3 py-2 text-xs italic text-ink-500">
                  &ldquo;{r.reviewText}&rdquo;
                </p>
                <p className="rounded-lg border border-brand-100 bg-brand-50/40 px-3 py-2 text-sm leading-relaxed text-ink-900">
                  {r.generatedReply}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Existing Guest AI Review Engine Settings */}
      <section className="op-card space-y-4">
        <h2 className="text-sm font-semibold text-ink-900">Guest AI Review Assistant — Language &amp; Anti-Duplicate Rules</h2>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'hinglish', label: 'Hinglish' },
            { id: 'english', label: 'English' },
            { id: 'hindi', label: 'Hindi' },
          ].map((l) => {
            const on = settings.languages.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => toggleLang(l.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  on ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-ink-200 bg-white text-ink-500'
                }`}
              >
                {on ? '✓ ' : ''}
                {l.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-ink-700">
            Default Language
            <select
              className="op-input mt-1"
              value={settings.defaultLanguage}
              onChange={(e) => setSettings((p) => ({ ...p, defaultLanguage: e.target.value }))}
            >
              {settings.languages.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-ink-700">
            Cooldown Days
            <input
              type="number"
              min={1}
              max={90}
              className="op-input mt-1"
              value={settings.rotationDays}
              onChange={(e) => setSettings((p) => ({ ...p, rotationDays: Number(e.target.value) || 14 }))}
            />
          </label>
          <label className="text-xs font-semibold text-ink-700">
            Max Words ({settings.maxWords}w)
            <select
              className="op-input mt-1"
              value={settings.maxWords}
              onChange={(e) => setSettings((p) => ({ ...p, maxWords: Number(e.target.value) || 50 }))}
            >
              {[35, 50, 75, 100].map((w) => (
                <option key={w} value={w}>{w} words</option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end">
          <Button size="sm" onClick={saveSettings} loading={saving}>
            <Save className="h-3.5 w-3.5" /> Save Settings
          </Button>
        </div>
      </section>

      <section className="op-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <MessageSquare className="h-4 w-4 text-brand-600" /> Recent Guest Review Drafts ({drafts.length})
          </h2>
        </div>

        {loading ? (
          <p className="py-6 text-sm text-ink-500">Loading drafts…</p>
        ) : drafts.length === 0 ? (
          <p className="py-10 text-center text-xs text-ink-400">No review drafts generated yet for this business.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {drafts.map((d) => (
              <li key={d._id} className="space-y-1.5 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-ink-400">{new Date(d.createdAt).toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-1.5">
                    {d.copiedAt && (
                      <Badge tone="neutral">
                        <Copy className="mr-1 inline h-3 w-3" /> Copied
                      </Badge>
                    )}
                    {d.openedGoogleAt && (
                      <Badge tone="green">
                        <CheckCircle2 className="mr-1 inline h-3 w-3" /> Opened Google
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-ink-800">{d.generatedDraft}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
