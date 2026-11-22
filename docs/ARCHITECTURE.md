# Architecture

How a request travels through OutPresence, where each responsibility lives, and why the
code is split the way it is. Read this before adding a feature; read [`plan.md`](../plan.md)
for the current state of the build.

---

## 1. One-process model

There is no separate API server any more. A single Next.js process serves both the
React app and the JSON API:

```
Browser ──► Next.js (App Router)
             ├── /dashboard, /login, /p/:slug …   React Server/Client Components
             └── /api/**                          Route Handlers  ──► MongoDB
```

Consequences worth knowing:

- Every non-auth endpoint talks to Mongo **through the same cached connection** (`src/lib/mongodb.js`), so serverless-style cold starts do not open a new socket each time.
- `sharp`, `mongoose` and `qrcode` are listed in `serverExternalPackages` inside `next.config.mjs` so the bundler does not try to rewrite their native/CJS internals.
- Uploaded files live on local disk and are streamed back by a route handler; nothing is read from `/public` at runtime.

---

## 2. Layers

| Layer            | Path               | Job                                                                 |
| ---------------- | ------------------ | ------------------------------------------------------------------- |
| Routes           | `src/app/**`       | Routing, metadata, page composition, loading/error UI               |
| Route handlers   | `src/app/api/**`   | HTTP contract only: read input → call service → return envelope      |
| Services         | `src/services/**`  | Business logic, ownership checks, transactions, Mongo queries        |
| Controllers      | `src/controllers/**` | **Legacy** Express-era handlers kept alive by the bridge (see §7) |
| Models           | `src/models/**`    | Mongoose schemas, indexes, pre-save hooks                            |
| Shared plumbing  | `src/lib/**`       | env, db, auth guards, response envelope, rate limit, bridge          |
| UI               | `src/components/**`| Presentational primitives, auth provider, dashboard chrome          |
| Constants        | `src/constants/**` | Roles, statuses, enums - the only place magic strings live          |

Rule of thumb: **new code stops at its service.** A route handler should be ~10 lines.

---

## 3. Request lifecycle

```
Request
  └─ handler(async (request, context) => …)      src/lib/http.js
       ├─ await connectDB()                       cached mongoose connection
       ├─ await requireUser(request)              Bearer header or cookie → User doc
       ├─ await requireTenant(request, bizId)     multi-tenant gate
       ├─ readJson(request)                       body parse + validation
       ├─ service call                            domain logic
       └─ success(data, { message, extra })       fixed envelope
                                                     │
                     throws ApiError / ValidationError / CastError / 11000
                                                     ▼
                                            errorResponse() → JSON + status
```

Every handler is wrapped, so **no route file contains a try/catch**. If you find one,
it is a bug.

### Response envelope

```json
{ "success": true,  "message": "optional", "count": 3, "data": { } }
{ "success": false, "error": { "message": "…", "details": [ ] } }
```

`handler()` maps errors automatically:

| Thrown                                       | Status |
| -------------------------------------------- | ------ |
| `badRequest()` / Mongoose `ValidationError`  | 400    |
| `unauthorized()`                             | 401    |
| `forbidden()`                                | 403    |
| `notFound()`                                 | 404    |
| `ApiError(msg, 409)` / Mongo duplicate key   | 409    |
| anything else                                 | 500 (message hidden in prod) |

---

## 4. Authentication and tenancy

- Passwords are bcrypt-hashed in a `pre('save')` hook on `User`; `password` is `select: false`, so it never leaks by accident.
- `signToken()` puts `{ id, role }` in a JWT (`JWT_EXPIRES_IN`, default 7d). The browser stores it in `localStorage` **and** mirrors it to a cookie so Server Components can read the session during SSR.
- Guards in `src/lib/auth.js`:

| Guard                        | Use for                                        |
| ---------------------------- | ---------------------------------------------- |
| `requireUser(request)`       | Anything that needs "a logged-in human"        |
| `requireSuperAdmin(request)` | `/api/admin/**`                                 |
| `requireTenant(request, id)` | Any `businessId`/slug scoped resource           |

`requireTenant` is the security boundary. A `business_owner` may only touch a business
where `ownerId === user._id && isActive`; a `super_admin` bypasses the ownership check
and receives `business: null`. **Never** query by `businessId` from a handler without it.

---

## 5. Data model

```
User ──owns──► Business ──1:1──► Profile
  │              ├── has many ──► ReviewDraft ──► AnalyticsEvent
  │              ├── has one  ──► Subscription ──► Plan
  │              └── has many ──► QrCodeAsset
  └── role: super_admin | business_owner

AuditLog      append-only trail of admin/user actions
SystemSetting single-document config (AI settings, feature flags)
```

Two invariants protect the physical product (the printed NFC/QR stand):

1. **Slugs never break.** Renaming a business moves the old slug into `previousSlugs`,
   and public lookups match `slug` **or** `previousSlugs`. A card printed last year must
   still open the right profile.
2. **Every QR resolves.** A card carries a permanent `qrPermanentId` (`qr_<hex8>`);
   if no business is assigned yet, the public route falls back to the `QrCodeAsset`
   and records the unassigned scan instead of 404-ing.

---

## 6. Public surface (the customer-facing path)

A diner taps the stand → `/r/:slug` (or `/p/:slug` directly) → the profile renders
with its Google review link → the app records `scan` analytics → the diner is nudged
to Google.

Both surfaces are idiomatic server code, never the legacy controller:

| File | Job |
| --- | --- |
| `src/services/profileService.js` | identifier resolution (slug, `previousSlugs`, `qrPermanentId`, `_id`, asset code), profile read, visit analytics, `qrRedirectMode` → URL |
| `src/app/p/[slug]/page.js` | server component + `generateMetadata`; `?src=qr\|nfc` decides `qr_visit` vs `profile_view` |
| `src/app/r/[slug]/route.js` | 302 to profile, Google, WhatsApp, website or a custom URL; crawler UAs go to the profile so OG tags render |
| `src/app/api/qrcodes/[code]/route.js` | printed-card fallback; an unassigned card answers `isUnassignedAsset` and `/p/<code>` offers on-scan pairing |

`/api/reviews/generate-draft` is the AI step: it reads the business profile and recent
keywords, calls OpenAI/Gemini, and stores a `ReviewDraft`. Without an API key the
service returns a deterministic template - the flow never hard-fails on a missing key.

---

## 7. The Express bridge (important, temporary)

Porting ~28k lines of Express controllers by hand would have taken days and risked
behaviour drift. Instead `src/lib/expressBridge.js` builds a pseudo `req`/`res` over the
Fetch API:

```js
export const POST = expressRoute(reviewController.createReview, { auth: requireUser });
```

`expressRoute` fills `req.user`, `req.body`, `req.params`, `req.query`, `req.ip` and
collects `res.status().json()`/`res.send()`/`res.redirect()` into a single
`NextResponse`, so the legacy controller runs **unmodified**.

What this costs, and why it is acceptable for now:

- No streaming, no `ReadableStream` responses.
- `req.params` comes from a small pattern matcher, not a router.
- Errors must be handled inside the controller as before.

**Do not add new features behind the bridge.** Rewrite a bridged endpoint into a
service + thin handler when you are already touching it. `plan.md` §7.4 tracks this as
debt; the goal is zero bridged routes.

---

## 8. Endpoint map

**Idiomatic** (service + thin handler):

```
GET  POST        /api/health
POST             /api/auth/register
POST             /api/auth/login
GET              /api/auth/me
POST             /api/auth/change-password
GET  POST        /api/businesses
GET  PUT DELETE  /api/businesses/:id
GET  POST        /api/businesses/:id/google-sync
GET  PUT         /api/reviews/replies/:businessId
POST             /api/reviews/replies/:businessId/generate
PATCH            /api/reviews/replies/:businessId/:replyId
POST             /api/uploads
POST             /api/uploads/base64
POST             /api/uploads/proxy
GET              /uploads/:path*            (disk streaming, not under /api)
```

**Public pages and metadata routes** (server components, not bridged):

```
GET              /p/:slug                  SSR profile + OpenGraph/Twitter/JSON-LD
GET              /r/:slug                  scan redirect, honours qrRedirectMode
GET              /api/qrcodes/:code        printed-card fallback
GET              /robots.txt               app/robots.js
GET              /sitemap.xml              app/sitemap.js (active businesses)
```

**Bridged** (legacy controller through `expressRoute`, grouped by area):

```
profiles     GET  /api/profiles/business/:businessId
             GET  /api/profiles/public/:slug
             POST /api/profiles/public/pair-asset
reviews      GET  /api/reviews/business/:businessId
             GET  /api/reviews/ready-review/:businessId
             POST /api/reviews/generate-draft
             POST /api/reviews/:draftId/copied
             POST /api/reviews/:draftId/opened-google
qr           GET  /api/qr/:slug
             GET  /api/qr/print-templates
             GET  /api/qr/business/:businessId/custom-card
             GET  /api/qr/business/:businessId/print-layout/:formatId
analytics    GET  /api/analytics/:businessId/dashboard
             POST /api/analytics/event
billing      GET  /api/billing/plans
             GET  /api/billing/subscription/:businessId
             POST /api/billing/subscription/:businessId/change-plan
admin        overview · users (+ :userId/status, :userId/password)
             audit-logs · ai-settings · ai-generate-prompt
             scrape-google-profile · generate-stand-image · bake-stand-artwork
             bulk-qr (generate, sync-businesses, assign-by-code, bulk-delete,
                      bulk-download, bulk-group, group/rename, group/delete, :id)
```

---

## 9. Adding a feature

1. Model changes → `src/models/*.js` (+ index if you will query it).
2. Domain logic → `src/services/<area>Service.js`. No `NextRequest`, no `NextResponse`.
3. HTTP layer → `src/app/api/<area>/route.js`, ~10 lines, always `handler()`.
4. UI → `src/app/(dashboard)/<page>/page.js` using `src/lib/client/api.js`.
5. Update `plan.md` checkbox **and** this file if the map changed.
6. `npm run build`, commit, push.

Checklist before you call it done: build passes, endpoint answers with the envelope,
tenant isolation holds for a second user, nothing secret is committed.
