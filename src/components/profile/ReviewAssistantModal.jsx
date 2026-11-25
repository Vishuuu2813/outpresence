'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Languages, Loader2, RefreshCw, ShieldCheck, Sparkles, Star, X } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { getVisitorFingerprint, trackEvent } from '@/lib/client/analytics.js';
import { ANALYTICS_EVENTS } from '@/constants/index.js';

const SUGGESTIONS = ['Friendly staff', 'Great quality', 'Quick service', 'Clean & welcoming'];

const LANGUAGE_LABELS = [
  { key: 'hinglish', label: 'Hinglish' },
  { key: 'english', label: 'English' },
  { key: 'hindi', label: 'हिन्दी (Hindi)' },
];

function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function extractPlaceId(input = '') {
  const raw = String(input || '').trim();
  if (!raw) return '';
  const chijMatch = raw.match(/(ChIJ[A-Za-z0-9_-]{10,})/);
  if (chijMatch) return chijMatch[1];
  const paramMatch = raw.match(/[?&](?:placeid|query_place_id)=([^&#]+)/i);
  return paramMatch ? decodeURIComponent(paramMatch[1]) : '';
}

function buildGoogleReviewTargets(business, draftGoogleUrl = '') {
  const placeId =
    extractPlaceId(business?.googlePlaces?.placeId) ||
    extractPlaceId(draftGoogleUrl) ||
    extractPlaceId(business?.googleReviewUrl) ||
    extractPlaceId(business?.locationCoords?.googleMapsUrl);

  const queryText = [business?.name, business?.address?.city].filter(Boolean).join(' ').trim();
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    queryText || 'Google Maps'
  )}${placeId ? `&query_place_id=${encodeURIComponent(placeId)}` : ''}`;

  const webReviewUrl =
    draftGoogleUrl ||
    business?.googleReviewUrl ||
    (placeId
      ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
      : mapsSearchUrl);

  const iosMapsUniversalUrl = placeId
    ? mapsSearchUrl
    : business?.googlePlaces?.mapsUri ||
      business?.locationCoords?.googleMapsUrl ||
      (/maps\.google\.|google\.com\/maps|maps\.app\.goo\.gl/i.test(webReviewUrl)
        ? webReviewUrl
        : mapsSearchUrl);

  const iosMapsAppSchemeUrl = `comgooglemaps://?q=${encodeURIComponent(
    queryText || business?.name || ''
  )}`;

  const iosChromeUrl = /^https:\/\//i.test(webReviewUrl)
    ? webReviewUrl.replace(/^https:\/\//i, 'googlechromes://')
    : '';

  return { webReviewUrl, iosMapsUniversalUrl, iosMapsAppSchemeUrl, iosChromeUrl };
}

function copyTextSynchronouslyAndAsync(text) {
  let syncCopied = false;
  if (typeof document !== 'undefined') {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.top = '-9999px';
      el.style.left = '-9999px';
      el.style.fontSize = '16px';
      document.body.appendChild(el);
      el.focus();
      el.select();
      el.setSelectionRange(0, text.length);
      syncCopied = document.execCommand('copy');
      document.body.removeChild(el);
    } catch {
      syncCopied = false;
    }
  }

  const asyncPromise =
    typeof navigator !== 'undefined' && navigator.clipboard?.writeText
      ? navigator.clipboard
          .writeText(text)
          .then(() => true)
          .catch(() => syncCopied)
      : Promise.resolve(syncCopied);

  return { syncCopied, asyncPromise };
}

export function ReviewAssistantModal({
  business,
  config = {},
  hideTriggerButton = false,
  autoOpen = false,
}) {
  const [open, setOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [mode, setMode] = useState('ready'); // 'ready' | 'custom'
  const [language, setLanguage] = useState(business?.reviewSettings?.defaultLanguage || 'hinglish');
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | ready
  const [draft, setDraft] = useState(null);
  const [reviewText, setReviewText] = useState('');
  const [copied, setCopied] = useState(false);
  const [openedGoogle, setOpenedGoogle] = useState(false);
  const [error, setError] = useState('');
  const seenDraftsRef = useRef([]);
  const autoOpenedRef = useRef(false);

  const allowedLanguages =
    Array.isArray(business?.reviewSettings?.languages) && business.reviewSettings.languages.length > 0
      ? business.reviewSettings.languages
      : ['hinglish', 'english', 'hindi'];

  const languageOptions = LANGUAGE_LABELS.filter((opt) => allowedLanguages.includes(opt.key));

  const title = config.title || `Review ${business?.name || 'Us'}`;
  const subtitle =
    config.subtitle || 'Ready-to-post 5-star Google review crafted for your visit. Edit or copy in 1 click.';
  const buttonText = config.buttonText || 'Write a Review';

  const loadReadyReview = useCallback(
    async (forceNew = false, langOverride = null) => {
      if (!business?._id) return;
      const targetLang = langOverride || language;
      setStatus('loading');
      setError('');
      setCopied(false);
      setOpenedGoogle(false);

      try {
        const fp = getVisitorFingerprint();
        const data = await api.post(`/api/reviews/ready-review/${business._id}`, {
          forceNew,
          language: targetLang,
          visitorFingerprint: fp,
          excludeDrafts: seenDraftsRef.current.slice(-30),
        });
        const nextText = data?.reviewText || '';
        if (nextText) {
          seenDraftsRef.current = [...seenDraftsRef.current, nextText].slice(-40);
        }
        setDraft(data);
        setReviewText(nextText);
        setStatus('ready');
      } catch {
        const city = business?.address?.city || '';
        const place = city ? ` in ${city}` : '';
        const fallback =
          targetLang === 'hindi'
            ? `${business.name}${place} में बहुत ही बढ़िया अनुभव रहा। स्टाफ विनम्र है और सेवा बेहतरीन है।`
            : targetLang === 'hinglish'
            ? `${business.name}${place} me experience bohot accha raha. Staff polite hai aur service top quality hai. Zaroor visit karein!`
            : `Had a wonderful experience at ${business.name}${place}. Friendly team and great quality service. Highly recommended!`;
        setReviewText(fallback);
        setDraft({ googleReviewUrl: business?.googleReviewUrl });
        setStatus('ready');
      }
    },
    [business, language]
  );

  const openModal = useCallback(() => {
    setOpen(true);
    setMode('ready');
    setError('');
    trackEvent(business._id, ANALYTICS_EVENTS.REVIEW_ASSISTANT_OPEN);
    loadReadyReview(false);
  }, [business._id, loadReadyReview]);

  useEffect(() => {
    setIsIOS(isIOSDevice());
  }, []);

  useEffect(() => {
    if (!autoOpen || autoOpenedRef.current || !business?._id) return;
    autoOpenedRef.current = true;
    openModal();
  }, [autoOpen, business?._id, openModal]);

  useEffect(() => {
    const onMessage = (event) => {
      const msgType = event?.data?.type;
      if (
        msgType === 'OUTPRESENCE_OPEN_REVIEW_MODAL' ||
        msgType === 'FUSERANK_OPEN_REVIEW_MODAL' ||
        msgType === 'FUSEONE_OPEN_REVIEW_MODAL'
      ) {
        openModal();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [openModal]);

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

  const generateCustomDraft = async () => {
    const text = feedback.trim();
    if (text.length < 3) {
      setError('Add a few words about your visit first.');
      return;
    }

    setError('');
    setStatus('loading');
    setCopied(false);

    try {
      const data = await api.post('/api/reviews/generate-draft', {
        businessId: business._id,
        userFeedback: text,
        ratingHint: 5,
        visitorFingerprint: getVisitorFingerprint(),
        excludeDrafts: seenDraftsRef.current.slice(-30),
      });
      const polished = data?.generatedDraft || '';
      if (polished) {
        seenDraftsRef.current = [...seenDraftsRef.current, polished].slice(-40);
      }
      setDraft(data);
      setReviewText(polished);
      setStatus('ready');
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Could not draft the review. Please try again.');
    }
  };

  const googleTargets = buildGoogleReviewTargets(business, draft?.googleReviewUrl);

  const copyOnly = async () => {
    const text = reviewText.trim();
    if (!text) return;
    const { syncCopied, asyncPromise } = copyTextSynchronouslyAndAsync(text);
    const ok = (await asyncPromise) || syncCopied;
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } else {
      setError('Copy failed - please select and copy the text manually.');
    }
    if (draft?.draftId) {
      api.post(`/api/reviews/${draft.draftId}/copied`, {}).catch(() => {});
    }
  };

  const postToGoogle = async (targetMode = 'web') => {
    const modeChoice = typeof targetMode === 'string' ? targetMode : 'web';
    const text = reviewText.trim();
    let clipPromise = Promise.resolve(false);
    if (text) {
      const { asyncPromise } = copyTextSynchronouslyAndAsync(text);
      clipPromise = asyncPromise;
      setCopied(true);
      setOpenedGoogle(true);
    }

    if (draft?.draftId) {
      api.post(`/api/reviews/${draft.draftId}/copied`, {}).catch(() => {});
      api
        .post(`/api/reviews/${draft.draftId}/opened-google`, {
          visitorFingerprint: getVisitorFingerprint(),
        })
        .catch(() => {});
    } else {
      trackEvent(business._id, ANALYTICS_EVENTS.GOOGLE_REVIEW_LINK_CLICK);
    }

    if (isIOS) {
      // Wait briefly so iOS Safari completes clipboard write before leaving the page.
      await Promise.race([clipPromise, new Promise((resolve) => setTimeout(resolve, 140))]);
      const iosDest =
        modeChoice === 'maps'
          ? googleTargets.iosMapsUniversalUrl
          : modeChoice === 'chrome' && googleTargets.iosChromeUrl
            ? googleTargets.iosChromeUrl
            : googleTargets.webReviewUrl;
      window.location.assign(iosDest);
      return;
    }

    window.open(googleTargets.webReviewUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {!hideTriggerButton && (
        <button
          type="button"
          onClick={openModal}
          className="op-btn w-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-ink-800 sm:w-auto"
        >
          <Star className="h-4 w-4" />
          {buttonText}
        </button>
      )}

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
            <div className="mb-3 h-1 w-full rounded-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                  <Sparkles className="h-3.5 w-3.5" /> Verified 5-Star Review Assistant
                </p>
                <h2 id="review-assistant-title" className="mt-1 font-display text-2xl leading-tight text-ink-900">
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

            <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{subtitle}</p>

            {/* Mode & Language Switcher */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50/70 p-2">
              <div className="flex items-center gap-1">
                <Languages className="ml-1 h-3.5 w-3.5 text-ink-400" />
                {languageOptions.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setLanguage(opt.key);
                      setMode('ready');
                      loadReadyReview(true, opt.key);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      language === opt.key && mode === 'ready'
                        ? 'bg-ink-900 text-white'
                        : 'text-ink-600 hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (mode === 'ready') {
                    setMode('custom');
                    setStatus('idle');
                  } else {
                    setMode('ready');
                    loadReadyReview(false);
                  }
                }}
                className="text-[11px] font-semibold text-brand-700 hover:underline"
              >
                {mode === 'ready' ? 'Write in own words →' : '← Instant 1-click draft'}
              </button>
            </div>

            {mode === 'custom' && status !== 'ready' ? (
              <div className="mt-4 space-y-3.5">
                <textarea
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  rows={4}
                  placeholder={config.promptGuidance || 'Mention what you liked about your experience…'}
                  className="op-input resize-none text-base sm:text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() =>
                        setFeedback((current) =>
                          current ? `${current}, ${suggestion.toLowerCase()}` : suggestion
                        )
                      }
                      className="rounded-full border border-ink-200 px-3 py-1 text-xs font-medium text-ink-600 hover:bg-ink-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
                <button
                  type="button"
                  onClick={generateCustomDraft}
                  disabled={status === 'loading'}
                  className="op-btn w-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Polishing your review…
                    </>
                  ) : (
                    <>
                      Polish my review <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            ) : status === 'loading' ? (
              <div className="mt-4 space-y-2.5 rounded-2xl border border-ink-100 bg-ink-50 p-5 animate-pulse">
                <div className="h-4 w-3/4 rounded bg-ink-200" />
                <div className="h-4 w-full rounded bg-ink-200" />
                <div className="h-4 w-5/6 rounded bg-ink-200" />
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs font-bold text-amber-900">
                  <span>★★★★★ 5.0 Stars Rated</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    <ShieldCheck className="h-3 w-3" /> Verified Phrasing
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="op-input resize-y text-base leading-relaxed sm:text-sm"
                />

                {openedGoogle && (
                  <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    <p>
                      <strong>Review copied!</strong> Just paste (long-press Paste / Ctrl+V) in Google and submit.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] font-semibold">
                      <a
                        href={googleTargets.webReviewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-800 underline underline-offset-2"
                      >
                        Open Google link again <ExternalLink className="h-3 w-3" />
                      </a>
                      {isIOS && (
                        <a
                          href={googleTargets.iosMapsUniversalUrl}
                          className="inline-flex items-center gap-1 text-emerald-800 underline underline-offset-2"
                        >
                          Open Google Maps App <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}

                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={copyOnly}
                    className="op-btn touch-manipulation border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy Text'}
                  </button>
                  <button
                    type="button"
                    onClick={() => postToGoogle('web')}
                    disabled={!reviewText.trim()}
                    className="op-btn touch-manipulation bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                    Copy & Post on Google
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isIOS && (
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-ink-100 bg-ink-50/70 px-3 py-2 text-[11px] text-ink-600">
                    <span>Not signed in on Safari?</span>
                    <button
                      type="button"
                      onClick={() => postToGoogle('maps')}
                      disabled={!reviewText.trim()}
                      className="touch-manipulation font-semibold text-brand-700 underline underline-offset-2 disabled:opacity-60"
                    >
                      Open Google Maps App →
                    </button>
                    {googleTargets.iosChromeUrl && (
                      <button
                        type="button"
                        onClick={() => postToGoogle('chrome')}
                        disabled={!reviewText.trim()}
                        className="touch-manipulation font-semibold text-ink-700 underline underline-offset-2 disabled:opacity-60"
                      >
                        Open in Chrome →
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => loadReadyReview(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Suggest Another Review
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default ReviewAssistantModal;
