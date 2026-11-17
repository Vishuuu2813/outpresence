'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '@/lib/client/api.js';

/** On-the-fly pairing for a printed card that has not been assigned yet. */
export function AssetActivationForm({ assetCode }) {
  const [identifier, setIdentifier] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (!identifier.trim()) {
      setError('Enter your business ID, slug or exact name.');
      return;
    }

    setError('');
    setStatus('saving');

    try {
      const data = await api.post('/api/profiles/public/pair-asset', {
        assetCode,
        businessIdentifier: identifier.trim(),
        notes: notes.trim(),
      });
      setResult(data);
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Could not pair this card. Please try again.');
    }
  };

  if (status === 'done' && result) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center">
        <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
        <p className="mt-2 text-sm font-semibold text-emerald-900">
          Paired with {result.business?.name}
        </p>
        <a
          href={result.redirectUrl}
          className="mt-3 inline-flex text-xs font-semibold text-emerald-700 underline underline-offset-4"
        >
          Open the profile
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-left">
      <div>
        <label htmlFor="business-identifier" className="op-label">
          Business ID, slug or name
        </label>
        <input
          id="business-identifier"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="BIZ-4F21A9 or my-cafe"
          className="op-input"
        />
      </div>

      <div>
        <label htmlFor="activation-notes" className="op-label">
          Note (optional)
        </label>
        <input
          id="activation-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Counter card, table 4"
          className="op-input"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === 'saving'}
        className="op-btn w-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
      >
        {status === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Activate this card
      </button>
    </form>
  );
}

export default AssetActivationForm;
