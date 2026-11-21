'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, MessageSquare, Save } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Badge } from '@/components/ui/Badge.jsx';

export default function DashboardReviewsPage() {
  const { activeBusiness, refresh } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [settings, setSettings] = useState({
    languages: ['hinglish', 'english', 'hindi'],
    defaultLanguage: 'hinglish',
    rotationDays: 14,
    maxWords: 50,
  });

  useEffect(() => {
    if (!activeBusiness?._id) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);

    if (activeBusiness.reviewSettings) {
      setSettings({
        languages: activeBusiness.reviewSettings.languages?.length ? activeBusiness.reviewSettings.languages : ['hinglish', 'english', 'hindi'],
        defaultLanguage: activeBusiness.reviewSettings.defaultLanguage || 'hinglish',
        rotationDays: activeBusiness.reviewSettings.rotationDays || 14,
        maxWords: activeBusiness.reviewSettings.maxWords || 50,
      });
    }

    api
      .raw(`/api/reviews/business/${activeBusiness._id}?limit=30`, { fresh: true })
      .then((res) => {
        if (!cancelled) setDrafts(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setDrafts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBusiness]);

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
    try {
      await api.put(`/api/businesses/${activeBusiness._id}`, { reviewSettings: settings });
      await refresh();
      setNotice('AI Review Engine settings saved!');
    } finally {
      setSaving(false);
    }
  }

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">AI Assistant</p>
        <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Review Drafts & Engine Rules</h1>
        <p className="mt-1 text-sm text-ink-500">
          Review recent 5-star customer suggestions and tune languages & length for {activeBusiness.name}.
        </p>
      </header>

      {notice && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{notice}</p>}

      <section className="op-card space-y-4">
        <h2 className="text-sm font-semibold text-ink-900">AI Language & Anti-Duplicate Configuration</h2>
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
            <MessageSquare className="h-4 w-4 text-brand-600" /> Recent Generated Drafts ({drafts.length})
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
