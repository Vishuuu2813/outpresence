'use client';

const VISITOR_KEY = 'outpresence.visitor';

/** Stable per-browser id so repeat scans can be de-duplicated server-side. */
export function getVisitorFingerprint() {
  if (typeof window === 'undefined') return '';

  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;

    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return '';
  }
}

/** Fire-and-forget telemetry: analytics must never block or break a guest action. */
export function trackEvent(businessId, eventType, extra = {}) {
  if (!businessId) return;

  const body = JSON.stringify({
    businessId,
    eventType,
    visitorFingerprint: getVisitorFingerprint(),
    ...extra,
  });

  try {
    // keepalive survives the navigation triggered by the click that records the event.
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
