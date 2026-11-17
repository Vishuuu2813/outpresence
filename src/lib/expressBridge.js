import { NextResponse } from 'next/server';
import { connectDB } from './mongodb.js';
import { errorResponse } from './http.js';
import { requireUser, requireSuperAdmin, requireTenant } from './auth.js';

/**
 * Compatibility layer for the controllers carried over from the Express server.
 *
 * They are written against (req, res, next); this adapter builds just enough of
 * those two objects on top of a Fetch API Request so the logic runs unchanged
 * inside a Next.js route handler. New endpoints should be written as services
 * (see src/services) and use handler() instead.
 */

function headerMap(request) {
  const headers = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  return headers;
}

async function readBody(request, headers) {
  if (request.method === 'GET' || request.method === 'HEAD') return {};

  const contentType = headers['content-type'] || '';
  const text = await request.text();
  if (!text) return {};

  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      return {};
    }
  }

  if (contentType.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(text));
  }

  return {};
}

function createResponseCollector(origin = 'http://localhost') {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    hasBody: false,
    finished: false,
    redirectResponse: null,

    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    getHeader(name) {
      return this.headers[name];
    },
    removeHeader(name) {
      delete this.headers[name];
      return this;
    },
    set(name, value) {
      return this.setHeader(name, value);
    },
    type(value) {
      this.headers['Content-Type'] = String(value).includes('/')
        ? String(value)
        : `text/${value}`;
      return this;
    },
    json(payload) {
      this.body = JSON.stringify(payload);
      this.headers['Content-Type'] = 'application/json';
      this.hasBody = true;
      this.finished = true;
      return this;
    },
    send(payload) {
      this.finished = true;
      if (payload === undefined || payload === null) {
        this.hasBody = false;
        return this;
      }
      if (typeof payload === 'object' && !Buffer.isBuffer(payload)) {
        return this.json(payload);
      }
      this.body = payload;
      this.hasBody = true;
      return this;
    },
    end(payload) {
      this.finished = true;
      if (payload !== undefined && payload !== null) {
        this.body = payload;
        this.hasBody = true;
      }
      return this;
    },
    redirect(statusOrUrl, maybeUrl) {
      const url = typeof statusOrUrl === 'number' ? maybeUrl : statusOrUrl;
      this.statusCode = typeof statusOrUrl === 'number' ? statusOrUrl : 302;
      this.finished = true;
      this.redirectResponse = NextResponse.redirect(new URL(url, origin), this.statusCode);
      return this.redirectResponse;
    },
    cookie() {
      return this;
    },
    clearCookie() {
      return this;
    },
  };
}

function toResponse(collector) {
  if (collector.redirectResponse) return collector.redirectResponse;

  if (collector.hasBody && Buffer.isBuffer(collector.body)) {
    return new NextResponse(collector.body, {
      status: collector.statusCode,
      headers: collector.headers,
    });
  }

  const payload =
    collector.body === undefined || collector.body === null
      ? null
      : typeof collector.body === 'string'
        ? collector.body
        : String(collector.body);

  return new NextResponse(payload, {
    status: collector.statusCode,
    headers: collector.headers,
  });
}

/**
 * Wrap a legacy Express controller as a Next.js route handler.
 *
 * @param {Function} controller                    (req, res, next) => any
 * @param {Object}   [options]
 * @param {'none'|'user'|'super_admin'} [options.auth]  Authentication guard.
 * @param {boolean}  [options.tenant]              Also enforce business ownership.
 */
export function expressRoute(controller, { auth = 'user', tenant = false } = {}) {
  return async (request, context) => {
    try {
      await connectDB();

      const params = context?.params ? await context.params : {};
      const url = new URL(request.url);
      const headers = headerMap(request);
      const body = await readBody(request, headers);

      const req = {
        method: request.method,
        url: request.url,
        originalUrl: url.pathname + url.search,
        headers,
        body,
        params,
        query: Object.fromEntries(url.searchParams.entries()),
        ip:
          (headers['x-forwarded-for'] || '').split(',')[0].trim() ||
          headers['x-real-ip'] ||
          '',
        protocol: url.protocol.replace(':', ''),
        get(name) {
          return headers[String(name).toLowerCase()];
        },
        cookies: {},
      };

      const res = createResponseCollector(url.origin);

      if (auth === 'super_admin') {
        req.user = await requireSuperAdmin(request);
      } else if (auth === 'user') {
        req.user = await requireUser(request);
      }

      if (tenant && req.user) {
        const businessId =
          params.businessId || params.id || req.query.businessId || body.businessId;
        const guard = await requireTenant(request, businessId, req.user);
        req.business = guard.business;
      }

      const next = (error) => {
        if (error) throw error;
      };

      await controller(req, res, next);

      return toResponse(res);
    } catch (error) {
      return errorResponse(error);
    }
  };
}
