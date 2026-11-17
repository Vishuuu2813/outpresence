'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Loader2, Sparkles, Star, X } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { getVisitorFingerprint, trackEvent } from '@/lib/client/analytics.js';
import { ANALYTICS_EVENTS } from '@/constants/index.js';

const SUGGESTIONS = ['Friendly staff', 'Great food', 'Quick service', 'Lovely ambience'];

export function ReviewAssistantModal({ business, config = {} }) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState('idle'); // idle | generating | ready
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const title = config.title || 'Share Your Genuine Experience';
  const subtitle =
    config.subtitle || 'Tell us what you loved in your own words. We will draft the review for you.';
  const buttonText = config.buttonText || 'Write a Review';

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open]);

  const openModal = () => {
    setOpen(true);
    setError('');
    trackEvent(business._id, ANALYTICS_EVENTS.REVIEW_ASSISTANT_OPEN);
  };

  const generate = async () => {
    const text = feedback.trim();
    if (text.length < 3) {
      setError('Add a few words about your visit first.');
      return;
    }

    setError('');
    setStatus('generating');
    setCopied(false);

    try {
      const data = await api.post('/api/reviews/generate-draft', {
        businessId: business._id,
        userFeedback: text,
        ratingHint: 5,
        visitorFingerprint: getVisitorFingerprint(),
      });

      setDraft(data);
      setStatus('ready');
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Could not draft the review. Please try again.');
    }
  };

  const copyDraft = async () => {
    if (!draft?.generatedDraft) return;

    try {
      await navigator.clipboard.writeText(draft.generatedDraft);
      setCopied(true);
    } catch {
      setError('Copy failed - select the text and copy it manually.');
      return;
    }

    api.post(`/api/reviews/${draft.draftId}/copied`, {}).catch(() => {});
  };

  const openGoogle = () => {
    const url = draft?.googleReviewUrl || business.googleReviewUrl;
    if (!url) {
      setError('This business has not added a Google review link yet.');
      return;
    }

    if (draft?.draftId) {
      api
        .post(`/api/reviews/${draft.draftId}/opened-google`, {
          visitorFingerprint: getVisitorFingerprint(),
        })
        .catch(() => {});
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="op-btn w-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-ink-800 sm:w-auto"
      >
        <Star className="h-4 w-4" />
        {buttonText}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <button
            type="button"
            aria-label="Close review assistant"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-assistant-title"
            className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                  <Sparkles className="h-3.5 w-3.5" /> AI review assistant
                </p>
                <h2 id="review-assistant-title" className="mt-1.5 font-display text-2xl leading-tight text-ink-900">
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-ink-500">{subtitle}</p>

            {status !== 'ready' ? (
              <div className="mt-5 space-y-4">
                <label htmlFor="review-feedback" className="text-sm font-medium text-ink-700">
                  What did you enjoy most?
                </label>
                <textarea
                  id="review-feedback"
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  rows={4}
                  placeholder={config.promptGuidance || 'The coffee, the staff, the ambience…'}
                  className="op-input resize-none"
                />

                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() =>
                        setFeedback((current) =>
                          current ? `${current}, ${suggestion.toLowerCase()}` : suggestion
                        )
                      }
                      className="rounded-full border border-ink-200 px-3 py-1 text-xs font-medium text-ink-600 transition hover:border-ink-300 hover:bg-ink-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
                )}

                <button
                  type="button"
                  onClick={generate}
                  disabled={status === 'generating'}
                  className="op-btn w-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
                >
                  {status === 'generating' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Writing your review…
                    </>
                  ) : (
                    <>
                      Draft my review <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-ink-100 bg-ink-50/70 p-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink-800">
                    {draft?.generatedDraft}
                  </p>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={copyDraft}
                    className="op-btn border border-ink-200 bg-white px-4 py-3 text-sm font-semibold text-ink-800 hover:bg-ink-50"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied' : 'Copy review'}
                  </button>
                  <button
                    type="button"
                    onClick={openGoogle}
                    className="op-btn bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <Star className="h-4 w-4" /> Open Google
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    setCopied(false);
                  }}
                  className="w-full text-center text-xs font-semibold text-ink-500 underline-offset-4 hover:text-ink-800 hover:underline"
                >
                  Edit what I wrote and draft again
                </button>

                {error && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
                )}

                <p className="text-center text-[11px] leading-relaxed text-ink-400">
                  Paste the draft into Google, add a star rating and publish. Your words, polished.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default ReviewAssistantModal;
