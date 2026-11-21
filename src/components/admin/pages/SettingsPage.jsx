'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bot,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  KeyRound,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import {
  Alert,
  Field,
  PageHeader,
  Panel,
  PanelHeader,
  Select,
  Spinner,
  Toggle,
  inputClass,
} from '@/components/admin/AdminUI.jsx';

const PROVIDER_ORDER = ['zlm', 'openai', 'gemini', 'grok'];

const PROVIDER_META = {
  zlm: {
    name: 'ZLM / Zhipu AI (GLM)',
    subtitle: 'Ultra-fast OpenAI-compatible review drafting',
    badge: 'Reviews',
    docsUrl: 'https://open.bigmodel.cn/',
  },
  openai: {
    name: 'OpenAI (GPT & Image-1)',
    subtitle: 'High-accuracy copy & GPT-Image stand backgrounds',
    badge: 'Reviews + Images',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  gemini: {
    name: 'Google Gemini / Imagen',
    subtitle: 'Gemini Flash text & Imagen 3 print artwork',
    badge: 'Reviews + Images',
    docsUrl: 'https://aistudio.google.com/apikey',
  },
  grok: {
    name: 'xAI Grok',
    subtitle: 'Fallback OpenAI-compatible text generation',
    badge: 'Reviews',
    docsUrl: 'https://console.x.ai/',
  },
};

const RANK_LABELS = [
  { rank: '1st · Primary', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' },
  { rank: '2nd · Secondary', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  { rank: '3rd · Tertiary', badgeClass: 'bg-orange-50 text-orange-800 border-orange-200' },
  { rank: '4th · Quaternary', badgeClass: 'bg-ink-50 text-ink-600 border-ink-200' },
];

const ASPECT_RATIOS = [
  { value: '2:3', label: '2:3 - 4x6 stand' },
  { value: '1:1', label: '1:1 - square' },
  { value: '3:4', label: '3:4 - portrait' },
  { value: '16:9', label: '16:9 - PVC card' },
  { value: '9:16', label: '9:16 - story' },
];

function cleanMultiKeyText(rawText) {
  if (!rawText) return '';
  const lines = rawText
    .replace(/[\r\n]+/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const rawJoined = rawText.replace(/[\r\n\s"'`]/g, '');
  if (rawJoined.length > 5 && !rawText.includes(',') && lines.length <= 2) {
    return rawJoined;
  }

  return rawText
    .split(',')
    .map((part) => part.replace(/[\r\n\s"'`]/g, '').trim())
    .filter((k) => k.length > 5)
    .join('\n');
}

export function SettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('ai');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [ai, setAi] = useState(null);
  const [aiDraft, setAiDraft] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [savingAi, setSavingAi] = useState(false);
  const [priorityTab, setPriorityTab] = useState('reviews'); // 'reviews' | 'images'
  const [dragIndex, setDragIndex] = useState(null);
  const [visibleKeys, setVisibleKeys] = useState({});

  const loadAi = useCallback(async () => {
    setLoadingAi(true);
    setError('');

    try {
      const payload = await api.raw('/api/admin/ai-settings');
      const data = payload?.data || null;
      setAi(data);

      if (data) {
        const providers = {};
        for (const key of PROVIDER_ORDER) {
          const provider = data.providers?.[key] || {};
          providers[key] = {
            enabledForReviews: Boolean(provider.enabledForReviews),
            enabledForImages: Boolean(provider.enabledForImages),
            baseUrl: provider.baseUrl || '',
            model: provider.model || '',
            imageModel: provider.imageModel || '',
            apiKeysText: provider.apiKeysText || '',
          };
        }

        const reviewPriority = Array.isArray(data.reviewProviderPriority) && data.reviewProviderPriority.length
          ? data.reviewProviderPriority
          : [data.reviewPrimaryProvider || 'zlm', ...PROVIDER_ORDER].filter((v, i, a) => a.indexOf(v) === i);

        const imagePriority = Array.isArray(data.imageProviderPriority) && data.imageProviderPriority.length
          ? data.imageProviderPriority
          : [data.imagePrimaryProvider || 'openai', ...PROVIDER_ORDER].filter((v, i, a) => a.indexOf(v) === i);

        setAiDraft({
          reviewProviderPriority: reviewPriority,
          imageProviderPriority: imagePriority,
          reviewPrimaryProvider: reviewPriority[0] || data.reviewPrimaryProvider || 'zlm',
          imagePrimaryProvider: imagePriority[0] || data.imagePrimaryProvider || 'openai',
          imageModel: data.imageModel || '',
          defaultAspectRatio: data.defaultAspectRatio || '2:3',
          providers,
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to load AI settings.');
    } finally {
      setLoadingAi(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'ai' && !ai) loadAi();
  }, [tab, ai, loadAi]);

  async function changePassword(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (passwords.next.length < 6) {
      setError('The new password must be at least 6 characters long.');
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setError('The new password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);

    try {
      await api.put('/api/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      setNotice('Password updated. Use it the next time you sign in.');
      setPasswords({ current: '', next: '', confirm: '' });
    } catch (err) {
      setError(err.message || 'Unable to change the password.');
    } finally {
      setSavingPassword(false);
    }
  }

  function updateProvider(key, field, value) {
    setAiDraft((prev) => ({
      ...prev,
      providers: {
        ...prev.providers,
        [key]: { ...prev.providers[key], [field]: value },
      },
    }));
  }

  function reorderPriority(mode, fromIdx, toIdx) {
    const field = mode === 'reviews' ? 'reviewProviderPriority' : 'imageProviderPriority';
    const primaryField = mode === 'reviews' ? 'reviewPrimaryProvider' : 'imagePrimaryProvider';

    setAiDraft((prev) => {
      const nextList = [...(prev[field] || PROVIDER_ORDER)];
      if (toIdx < 0 || toIdx >= nextList.length) return prev;
      const [moved] = nextList.splice(fromIdx, 1);
      nextList.splice(toIdx, 0, moved);
      return {
        ...prev,
        [field]: nextList,
        [primaryField]: nextList[0],
      };
    });
  }

  async function saveAi() {
    if (!aiDraft) return;
    setSavingAi(true);
    setError('');
    setNotice('');

    try {
      await api.put('/api/admin/ai-settings', {
        reviewProviderPriority: aiDraft.reviewProviderPriority,
        imageProviderPriority: aiDraft.imageProviderPriority,
        reviewPrimaryProvider: aiDraft.reviewProviderPriority[0],
        imagePrimaryProvider: aiDraft.imageProviderPriority[0],
        imageModel: aiDraft.imageModel,
        defaultAspectRatio: aiDraft.defaultAspectRatio,
        providers: aiDraft.providers,
      });
      setNotice('AI provider waterfall & API keys saved.');
      setAi(null);
      await loadAi();
    } catch (err) {
      setError(err.message || 'Unable to save AI settings.');
    } finally {
      setSavingAi(false);
    }
  }

  const providerLabels = ai?.providers || {};
  const activePriorityList =
    priorityTab === 'reviews'
      ? aiDraft?.reviewProviderPriority || PROVIDER_ORDER
      : aiDraft?.imageProviderPriority || PROVIDER_ORDER;

  function countKeys(text = '') {
    return text
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 5).length;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Settings & AI Waterfall"
        description="Configure multi-provider fallback queues, multi-key rotation, and your administrator credentials."
      />

      <div className="flex gap-1 rounded-xl border border-ink-100 bg-white p-1 shadow-card">
        {[
          { id: 'ai', label: 'AI providers & waterfall', icon: Bot },
          { id: 'security', label: 'My security', icon: ShieldCheck },
        ].map((entry) => {
          const Icon = entry.icon;
          const active = tab === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setTab(entry.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                active ? 'bg-ink-900 text-white' : 'text-ink-500 hover:bg-ink-50 hover:text-ink-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              {entry.label}
            </button>
          );
        })}
      </div>

      {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert tone="success" onClose={() => setNotice('')}>{notice}</Alert>}

      {tab === 'security' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel className="lg:col-span-2">
            <PanelHeader icon={KeyRound} title="Change your password" description="Applies to this admin account only" />
            <form onSubmit={changePassword} className="space-y-4 px-5 py-5">
              <Field label="Current password">
                <input
                  type="password"
                  className={inputClass}
                  value={passwords.current}
                  onChange={(event) => setPasswords((prev) => ({ ...prev, current: event.target.value }))}
                  autoComplete="current-password"
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="New password" hint="Minimum 6 characters.">
                  <input
                    type="password"
                    className={inputClass}
                    value={passwords.next}
                    onChange={(event) => setPasswords((prev) => ({ ...prev, next: event.target.value }))}
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Confirm new password">
                  <input
                    type="password"
                    className={inputClass}
                    value={passwords.confirm}
                    onChange={(event) => setPasswords((prev) => ({ ...prev, confirm: event.target.value }))}
                    autoComplete="new-password"
                  />
                </Field>
              </div>
              <div className="flex justify-end border-t border-ink-100 pt-4">
                <Button type="submit" variant="brand" loading={savingPassword} disabled={!passwords.next || !passwords.confirm}>
                  Update password
                </Button>
              </div>
            </form>
          </Panel>

          <Panel>
            <PanelHeader icon={ShieldCheck} title="Account" />
            <dl className="space-y-3 px-5 py-4 text-sm">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Name</dt>
                <dd className="mt-0.5 font-medium text-ink-900">{user?.name || '-'}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Email</dt>
                <dd className="mt-0.5 text-ink-700">{user?.email || '-'}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Role</dt>
                <dd className="mt-0.5">
                  <span className="inline-flex rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700 ring-1 ring-violet-200">
                    Super admin
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">Access</dt>
                <dd className="mt-0.5 text-ink-700">Full platform access</dd>
              </div>
            </dl>
          </Panel>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-ink-500">
              Drag cards or click arrows to set your fallback order. If 1st hits rate limit (429), traffic automatically cascades to 2nd → 3rd → 4th.
            </p>
            <Button variant="secondary" onClick={loadAi} loading={loadingAi}>
              <RefreshCw className="h-4 w-4" /> Reload
            </Button>
          </div>

          {loadingAi && !aiDraft ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-ink-100 bg-white py-20 text-sm text-ink-500">
              <Spinner className="h-5 w-5 text-brand-600" /> Loading provider configuration...
            </div>
          ) : aiDraft ? (
            <>
              <Panel>
                <PanelHeader
                  icon={SlidersHorizontal}
                  title="Priority Waterfall Routing"
                  description="Separate automatic fallback queues for Review Copy vs. Card Studio Artwork"
                  actions={
                    <div className="flex rounded-xl border border-ink-200 bg-ink-50 p-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setPriorityTab('reviews')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                          priorityTab === 'reviews' ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Reviews Queue
                      </button>
                      <button
                        type="button"
                        onClick={() => setPriorityTab('images')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                          priorityTab === 'images' ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800'
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" /> Images Queue
                      </button>
                    </div>
                  }
                />

                <div className="space-y-4 px-5 py-5">
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    {activePriorityList.map((key, index) => {
                      const draft = aiDraft.providers[key] || {};
                      const meta = PROVIDER_META[key] || { name: key.toUpperCase() };
                      const enabled = priorityTab === 'reviews' ? draft.enabledForReviews : draft.enabledForImages;
                      const keysCount = countKeys(draft.apiKeysText) || providerLabels[key]?.keysCount || 0;
                      const rankInfo = RANK_LABELS[index] || RANK_LABELS[3];

                      return (
                        <div
                          key={key}
                          draggable
                          onDragStart={() => setDragIndex(index)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragIndex !== null && dragIndex !== index) {
                              reorderPriority(priorityTab, dragIndex, index);
                            }
                            setDragIndex(null);
                          }}
                          className={`group relative flex flex-col justify-between rounded-2xl border p-4 transition ${
                            enabled
                              ? 'border-ink-200 bg-white shadow-sm hover:border-brand-300'
                              : 'border-dashed border-ink-200 bg-ink-50/50 opacity-75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${rankInfo.badgeClass}`}>
                                <GripVertical className="h-3 w-3 cursor-grab opacity-60" />
                                {rankInfo.rank}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProvider(
                                    key,
                                    priorityTab === 'reviews' ? 'enabledForReviews' : 'enabledForImages',
                                    !enabled
                                  )
                                }
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                                  enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-ink-200 text-ink-600'
                                }`}
                              >
                                {enabled ? 'Enabled' : 'Disabled'}
                              </button>
                            </div>
                            <p className="mt-2.5 text-sm font-semibold text-ink-900">{meta.name}</p>
                            <p className="mt-0.5 text-[11px] text-ink-500">
                              {keysCount > 0 ? `${keysCount} key(s) ready` : 'No API keys configured'}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => reorderPriority(priorityTab, index, index - 1)}
                                className="rounded-lg border border-ink-200 p-1 text-ink-600 hover:bg-ink-100 disabled:opacity-35"
                                title="Move higher priority"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={index === activePriorityList.length - 1}
                                onClick={() => reorderPriority(priorityTab, index, index + 1)}
                                className="rounded-lg border border-ink-200 p-1 text-ink-600 hover:bg-ink-100 disabled:opacity-35"
                                title="Move lower priority"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {index < activePriorityList.length - 1 && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-ink-400">
                                Fallback <ArrowRight className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid gap-4 border-t border-ink-100 pt-4 sm:grid-cols-2">
                    <Field label="Default stand aspect ratio">
                      <Select
                        value={aiDraft.defaultAspectRatio}
                        onChange={(event) => setAiDraft((prev) => ({ ...prev, defaultAspectRatio: event.target.value }))}
                        options={ASPECT_RATIOS}
                        className="w-full"
                      />
                    </Field>
                    <Field label="Global default image model" hint="Fallback model ID when the provider card leaves image model blank.">
                      <input
                        className={inputClass}
                        value={aiDraft.imageModel}
                        onChange={(event) => setAiDraft((prev) => ({ ...prev, imageModel: event.target.value }))}
                        placeholder="gpt-image-1 / imagen-3.0-generate-002"
                      />
                    </Field>
                  </div>
                </div>
              </Panel>

              <div className="grid gap-4 xl:grid-cols-2">
                {PROVIDER_ORDER.map((key) => {
                  const serverMeta = providerLabels[key] || {};
                  const uiMeta = PROVIDER_META[key] || {};
                  const draft = aiDraft.providers[key];
                  const revRank = aiDraft.reviewProviderPriority.indexOf(key) + 1;
                  const imgRank = aiDraft.imageProviderPriority.indexOf(key) + 1;
                  const keysVisible = Boolean(visibleKeys[key]);

                  return (
                    <Panel key={key}>
                      <PanelHeader
                        icon={Bot}
                        title={serverMeta.name || uiMeta.name || key.toUpperCase()}
                        description={`${countKeys(draft.apiKeysText) || serverMeta.keysCount || 0} active key(s) · Rev #${revRank} · Img #${imgRank}`}
                        actions={
                          uiMeta.docsUrl ? (
                            <a
                              href={uiMeta.docsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-600 hover:bg-ink-50"
                            >
                              Get API Keys <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : null
                        }
                      />
                      <div className="space-y-4 px-5 py-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-xl border border-ink-100 bg-ink-50/50 px-3 py-2.5">
                            <Toggle
                              checked={draft.enabledForReviews}
                              onChange={(value) => updateProvider(key, 'enabledForReviews', value)}
                              label="Review drafts"
                              description="Text generation"
                            />
                          </div>
                          <div className="rounded-xl border border-ink-100 bg-ink-50/50 px-3 py-2.5">
                            <Toggle
                              checked={draft.enabledForImages}
                              onChange={(value) => updateProvider(key, 'enabledForImages', value)}
                              label="Artwork"
                              description="Image generation"
                            />
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Base URL">
                            <input
                              className={inputClass}
                              value={draft.baseUrl}
                              onChange={(event) => updateProvider(key, 'baseUrl', event.target.value)}
                              placeholder="https://api.example.com/v1"
                            />
                          </Field>
                          <Field label="Text model">
                            <input
                              className={inputClass}
                              value={draft.model}
                              onChange={(event) => updateProvider(key, 'model', event.target.value)}
                              placeholder="model-id"
                            />
                          </Field>
                        </div>

                        {key !== 'zlm' && key !== 'grok' && (
                          <Field label="Image model">
                            <input
                              className={inputClass}
                              value={draft.imageModel}
                              onChange={(event) => updateProvider(key, 'imageModel', event.target.value)}
                              placeholder="gpt-image-1 / imagen-3.0-generate-002"
                            />
                          </Field>
                        )}

                        <div>
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink-700">
                              API keys (one per line — auto-rotates on 429)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateProvider(key, 'apiKeysText', cleanMultiKeyText(draft.apiKeysText))}
                                className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-2 py-0.5 text-[10px] font-semibold text-ink-600 hover:bg-ink-100"
                                title="Fix line-wrapped / comma-separated keys"
                              >
                                <Wand2 className="h-3 w-3" /> Clean keys
                              </button>
                              <button
                                type="button"
                                onClick={() => setVisibleKeys((prev) => ({ ...prev, [key]: !prev[key] }))}
                                className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-2 py-0.5 text-[10px] font-semibold text-ink-600 hover:bg-ink-100"
                              >
                                {keysVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                {keysVisible ? 'Hide' : 'Show'}
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={3}
                            className={`${inputClass} resize-y font-mono text-[12px] ${
                              !keysVisible ? '[text-security:disc] [-webkit-text-security:disc]' : ''
                            }`}
                            value={draft.apiKeysText}
                            onChange={(event) => updateProvider(key, 'apiKeysText', event.target.value)}
                            placeholder="Paste API key(s) one per line (sk-...)"
                          />
                          <p className="mt-1 text-[11px] text-ink-400">
                            Existing masked keys containing •••• are safely preserved when saved.
                          </p>
                        </div>
                      </div>
                    </Panel>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <Button variant="brand" onClick={saveAi} loading={savingAi}>
                  <Save className="h-4 w-4" /> Save AI waterfall & keys
                </Button>
              </div>
            </>
          ) : (
            <Panel className="px-5 py-12 text-center text-sm text-ink-500">
              AI settings are unavailable right now. Reload to try again.
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
