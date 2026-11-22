'use client';

const TOKEN_KEY = 'outpresence.token';

export const authToken = {
  get() {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(token) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(TOKEN_KEY, token);
    // Mirror into a cookie so server components can read the session too.
    document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
  },
  clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(TOKEN_KEY);
    document.cookie = `${TOKEN_KEY}=; path=/; max-age=0`;
  },
};

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function parse(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const GET_TTL_MS = 60 * 1000;
const getCache = new Map();

function readCache(key) {
  const hit = getCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > hit.ttl) {
    getCache.delete(key);
    return null;
  }
  return hit.payload;
}

/** Drop cached GETs. Any mutation clears the whole cache so lists never look stale. */
export function invalidateApiCache(prefix = '') {
  if (!prefix) {
    getCache.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.startsWith(prefix)) getCache.delete(key);
  }
}

const inFlight = new Map();

async function send(path, options = {}) {
  const { method = 'GET', fresh = false, ttl = GET_TTL_MS } = options;
  const isGet = method === 'GET';

  if (isGet && !fresh) {
    const cached = readCache(path);
    if (cached) return cached;
    // Two components asking for the same list share one request.
    if (inFlight.has(path)) return inFlight.get(path);
  }

  const task = perform(path, options, { isGet, ttl });
  if (isGet) inFlight.set(path, task);

  try {
    return await task;
  } finally {
    if (isGet) inFlight.delete(path);
  }
}

async function perform(path, { method = 'GET', body, headers = {}, signal } = {}, { isGet, ttl }) {
  const token = authToken.get();
  const isForm = body instanceof FormData;

  const response = await fetch(path, {
    method,
    signal,
    headers: {
      ...(isForm || !body ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  const payload = parse(await response.text());

  if (!response.ok || payload?.success === false) {
    const message = payload?.error?.message || `Request failed (${response.status})`;
    if (response.status === 401) {
      authToken.clear();
      invalidateApiCache();
    }
    throw new ApiError(message, response.status, payload?.error?.details);
  }

  if (isGet) getCache.set(path, { at: Date.now(), payload, ttl });
  else invalidateApiCache();

  return payload;
}

async function request(path, options) {
  const payload = await send(path, options);
  return payload?.data ?? null;
}

export const api = {
  get: (path, options) => request(path, options),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  del: (path, options) => request(path, { ...options, method: 'DELETE' }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),

  /** Full envelope - pagination, stats, counts, message. */
  raw: (path, options) => send(path, options),
  rawPost: (path, body, options) => send(path, { ...options, method: 'POST', body }),

  /** Force the next GET to hit the network (after a write you did outside this client). */
  invalidate: invalidateApiCache,

  /** POST a JSON body and save the binary response to disk (ZIP exports). */
  async download(path, body, filename = 'download.zip') {
    const token = authToken.get();
    const response = await fetch(path, {
      method: 'POST',
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const payload = parse(await response.text().catch(() => ''));
      throw new ApiError(
        payload?.error?.message || `Download failed (${response.status})`,
        response.status
      );
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },

  upload(file, field = 'image') {
    const form = new FormData();
    form.append(field, file);
    return request('/api/uploads', { method: 'POST', body: form });
  },

  uploadBase64(dataUrl, filename) {
    return request('/api/uploads/base64', {
      method: 'POST',
      body: { dataUrl, filename },
    });
  },
};

export default api;
