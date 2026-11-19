'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bot, KeyRound, RefreshCw, Save, ShieldCheck, SlidersHorizontal } from 'lucide-react';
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
const ASPECT_RATIOS = [
  { value: '2:3', label: '2:3 - 4x6 stand' },
  { value: '1:1', label: '1:1 - square' },
  { value: '3:4', label: '3:4 - portrait' },
  { value: '16:9', label: '16:9 - PVC card' },
  { value: '9:16', label: '9:16 - story' },
];

export function SettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('security');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [ai, setAi] = useState(null);
  const [aiDraft, setAiDraft] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [savingAi, setSavingAi] = useState(false);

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
        setAiDraft({
          reviewPrimaryProvider: data.reviewPrimaryProvider || 'zlm',
          imagePrimaryProvider: data.imagePrimaryProvider || 'gemini',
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

  async function saveAi() {
    if (!aiDraft) return;
    setSavingAi(true);
    setError('');
    setNotice('');

    try {
      await api.put('/api/admin/ai-settings', {
        reviewPrimaryProvider: aiDraft.reviewPrimaryProvider,
        imagePrimaryProvider: aiDraft.imagePrimaryProvider,
        imageModel: aiDraft.imageModel,
        defaultAspectRatio: aiDraft.defaultAspectRatio,
        providers: aiDraft.providers,
      });
      setNotice('AI settings saved.');
      setAi(null);
      await loadAi();
    } catch (err) {
      setError(err.message || 'Unable to save AI settings.');
    } finally {
      setSavingAi(false);
    }
  }

  const providerLabels = ai?.providers || {};
  const routingOptions = PROVIDER_ORDER.map((key) => ({
    value: key,
    label: providerLabels[key]?.name || key.toUpperCase(),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Your own credentials and the shared AI provider routing used by every generated asset."
      />

      <div className="flex gap-1 rounded-xl border border-ink-100 bg-white p-1 shadow-card">
        {[
          { id: 'security', label: 'My security', icon: ShieldCheck },
          { id: 'ai', label: 'AI providers', icon: Bot },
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
          <div className="flex justify-end">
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
                  title="Generation routing"
                  description="Which provider answers review drafts, and which one paints the artwork"
                />
                <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="Review drafts primary">
                    <Select
                      value={aiDraft.reviewPrimaryProvider}
                      onChange={(event) => setAiDraft((prev) => ({ ...prev, reviewPrimaryProvider: event.target.value }))}
                      options={routingOptions}
                      className="w-full"
                    />
                  </Field>
                  <Field label="Artwork primary">
                    <Select
                      value={aiDraft.imagePrimaryProvider}
                      onChange={(event) => setAiDraft((prev) => ({ ...prev, imagePrimaryProvider: event.target.value }))}
                      options={routingOptions}
                      className="w-full"
                    />
                  </Field>
                  <Field label="Aspect ratio">
                    <Select
                      value={aiDraft.defaultAspectRatio}
                      onChange={(event) => setAiDraft((prev) => ({ ...prev, defaultAspectRatio: event.target.value }))}
                      options={ASPECT_RATIOS}
                      className="w-full"
                    />
                  </Field>
                  <Field label="Image model" hint="Used when the provider has no override.">
                    <input
                      className={inputClass}
                      value={aiDraft.imageModel}
                      onChange={(event) => setAiDraft((prev) => ({ ...prev, imageModel: event.target.value }))}
                      placeholder="imagen-3.0-generate-002"
                    />
                  </Field>
                </div>
              </Panel>

              <div className="grid gap-4 xl:grid-cols-2">
                {PROVIDER_ORDER.map((key) => {
                  const meta = providerLabels[key] || {};
                  const draft = aiDraft.providers[key];
                  return (
                    <Panel key={key}>
                      <PanelHeader
                        icon={Bot}
                        title={meta.name || key.toUpperCase()}
                        description={`${meta.keysCount || 0} stored key${meta.keysCount === 1 ? '' : 's'}`}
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
                              placeholder="image-model-id"
                            />
                          </Field>
                        )}

                        <Field
                          label="API keys"
                          hint="One key per line. Rows already masked are kept as-is when saved."
                        >
                          <textarea
                            rows={3}
                            className={`${inputClass} resize-y font-mono text-[12px]`}
                            value={draft.apiKeysText}
                            onChange={(event) => updateProvider(key, 'apiKeysText', event.target.value)}
                            placeholder="sk-..."
                          />
                        </Field>
                      </div>
                    </Panel>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <Button variant="brand" onClick={saveAi} loading={savingAi}>
                  <Save className="h-4 w-4" /> Save AI settings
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
