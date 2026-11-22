# OutPresence - Master Plan

> This file is the single source of truth for what OutPresence is, what already works,
> and what is still to be built. Read it before touching code. Update it whenever a
> phase or decision changes.

Last updated: 2026-11-17

## 0. Reading order

| Document | Use it for |
| -------- | ---------- |
| `plan.md` (this file) | product definition, endpoint map, roadmap |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | request lifecycle, guards, data model, how to add a feature |
| [`docs/SETUP.md`](docs/SETUP.md) | first run, env reference, troubleshooting, deploy |
| [`docs/BOOTSTRAP_PROMPT.md`](docs/BOOTSTRAP_PROMPT.md) | copy-paste prompts to cold-start or resume this build in Qoder |
| [`AGENTS.md`](AGENTS.md) | hard rules for agents (and humans) editing this repo |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | branch, commit, PR checklist |

---

## 1. What OutPresence is

OutPresence is the reputation layer for local businesses.

A business gets:

1. **A public profile** at `/p/<slug>` - hours, contact, gallery, offers, review CTA.
2. **An AI review assistant** - the guest answers what they loved, OutPresence drafts an
   on-brand review in their language, they copy it and publish on Google in seconds.
3. **Physical assets** - QR stickers, PVC cards, acrylic stands. Printable from the browser,
   each asset is a tracked code that resolves to the profile.
4. **Owner analytics** - scans, profile views, click-throughs, review conversions.

It is multi-tenant: `business_owner` sees only their own business, `super_admin` sees
everything and manages users, plans, AI settings and the bulk QR registry.

## 2. Origin of the codebase

OutPresence is a **rebrand and re-platform** of the earlier `FuseRank` project
(`Google Reviews Saas`: Vite + React client, Express + Mongoose server, npm workspaces).
Nothing was thrown away: the Mongoose schemas, AI services, QR pipeline and the whole
admin surface were carried over, then rewired onto Next.js.

**Stack now**

| Layer     | Choice                                              |
| --------- | --------------------------------------------------- |
| Framework | Next.js 15 (App Router), JavaScript (no TS)         |
| UI        | React 19, Tailwind CSS 3, lucide-react              |
| Data      | MongoDB + Mongoose 8                                |
| Auth      | JWT bearer token, `Authorization: Bearer <token>`   |
| AI        | OpenAI / multi-provider via `aiProviderService`     |
| Imaging   | sharp, qrcode, html2canvas (browser)                |

Language stays JavaScript on purpose: ~28k lines of existing JS/JSX ported without a
type-migration side-quest. Revisit only with a dedicated typing phase.

## 3. Repository layout

```
src/
  app/
    layout.js                 root shell (metadata, fonts, Tailwind tokens)
    page.js                   marketing landing page
    api/.../route.js          one file per URL - see section 5
    uploads/[...path]/route.js  streams <cwd>/uploads/* (uploads live outside /public)
  components/                 shared UI (ui/, profile/, review/, qr/, card-studio/)
  constants/index.js          roles, events, categories, themes
  controllers/                legacy Express controllers (see section 6)
  lib/
    env.js                    typed ENV object (single source for process.env)
    mongodb.js                cached Mongoose connection
    http.js                   success/failure envelope, ApiError, handler()
    auth.js                   signToken, requireUser, requireSuperAdmin, requireTenant
    rateLimit.js              in-memory fixed-window limiter
    expressBridge.js          adapter: legacy (req,res,next) -> route handler
    slugify.js, utils/        helpers (scraper, cardCompositor, keywords, logger)
  models/                     10 Mongoose schemas (owners of the data contract)
  services/                   business logic (businessService, aiReviewService, ...)
uploads/                      runtime files (git-ignored)
```

## 4. Data model

| Model            | Purpose                                                            |
| ---------------- | ------------------------------------------------------------------ |
| `User`           | Accounts. `super_admin` \| `business_owner`. bcrypt hash on save.   |
| `Business`       | Tenant root: slug (+`previousSlugs`), contacts, hours, review URL.  |
| `Profile`        | Public page config: theme, branding, `sectionsConfig`, SEO.        |
| `Plan`           | Subscription catalogue (`starter` auto-created).                   |
| `Subscription`   | Business ↔ plan, period, status.                                   |
| `ReviewDraft`    | AI-generated drafts + `copied` / `openedGoogle` funnel flags.       |
| `ReviewReply`    | AI-drafted owner replies + auto-reply queue for customer reviews.  |
| `QrCodeAsset`    | Bulk QR/NFC registry, `code` is what appears in `/p/<code>`.        |
| `AnalyticsEvent` | Raw telemetry (view, scan, click, review funnel).                   |
| `AuditLog`       | Admin/owner mutations.                                             |
| `SystemSetting`  | Singleton settings, including masked AI provider keys.             |

Two invariants that must never regress:

1. **Slug safety** - renaming a business pushes the old slug into `previousSlugs`; printed
   QR codes must resolve forever.
2. **Tenant isolation** - every business-scoped endpoint calls `requireTenant`; super admins
   bypass it deliberately, nobody else does.

## 5. API surface (all live)

Auth - `services` + thin handlers, idiomatic.

| Method | Route                          |
| ------ | ------------------------------ |
| POST   | `/api/auth/register` (closed - always 403) |
| POST   | `/api/auth/login`              |
| GET    | `/api/auth/me`                 |
| PUT    | `/api/auth/change-password`    |
| GET    | `/api/health`                  |
| GET/POST | `/api/businesses`            |
| GET/PUT/DELETE | `/api/businesses/[id]` |

Ported from Express through `expressRoute()` (behaviour identical):

| Area      | Routes                                                                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Profiles  | `GET /api/profiles/public/[slug]`, `POST /api/profiles/public/pair-asset`, `GET/PUT /api/profiles/business/[businessId]`                    |
| Reviews   | `POST /api/reviews/ready-review/[businessId]`, `POST /api/reviews/generate-draft`, `POST /api/reviews/[draftId]/copied`, `POST /api/reviews/[draftId]/opened-google`, `GET /api/reviews/business/[businessId]` |
| QR        | `GET /api/qr/print-templates`, `GET /api/qr/[slug]`, `GET /api/qr/business/[businessId]/print-layout/[formatId]`, `GET /api/qr/business/[businessId]/custom-card` |
| Analytics | `POST /api/analytics/event`, `GET /api/analytics/[businessId]/dashboard`                                                                   |
| Billing   | `GET /api/billing/plans`, `GET /api/billing/subscription/[businessId]`, `POST /api/billing/subscription/[businessId]/change-plan`          |
| Admin     | `overview`, `audit-logs`, `users` (GET, POST = create account), `users/[userId]/password`, `users/[userId]/status`                        |
| Bulk QR   | `GET/POST bulk-qr`, `generate`, `[id]` (GET/PUT/DELETE), `bulk-download`, `bulk-delete`, `bulk-group`, `group/rename`, `group/delete`, `assign-by-code`, `sync-businesses` |
| AI admin  | `GET/PUT ai-settings`, `ai-generate-prompt`, `generate-stand-image`, `bake-stand-artwork`, `scrape-google-profile`                          |
| Uploads   | `POST /api/uploads` (multipart), `POST /api/uploads/base64`, `GET /api/uploads/proxy?url=`, `GET /uploads/[...path]`                        |

Public surface (idiomatic, no legacy controller - all reads go through
`src/services/profileService.js`):

| Route | Purpose |
| --- | --- |
| `GET /p/:slug` | server-rendered profile + `generateMetadata` (OpenGraph, Twitter, LocalBusiness JSON-LD); `?src=qr\|nfc` attribution |
| `GET /r/:slug` | scan redirect honouring `qrRedirectMode`; crawlers are sent to the profile |
| `GET /api/qrcodes/:code` | printed-card fallback: assigned business, or `isUnassignedAsset` |
| `GET /robots.txt` `/sitemap.xml` | `app/robots.js`, `app/sitemap.js` |

## 6. The legacy controller layer (important)

Files in `src/controllers/` are the **original Express controllers**, copied with only
import specifiers rewritten. They still speak `(req, res, next)`; `src/lib/expressBridge.js`
adapts them to a Fetch `Request`/`Response`.

Why: it delivered full endpoint parity on day one with zero behaviour risk.

Rules for working with them:

- Fixing a bug there is fine and encouraged.
- Adding a **new** endpoint means writing `src/services/<name>Service.js` plus a thin
  `handler()`-based route - do not extend the legacy bridge.
- Migrating a controller out of the bridge is a welcome PR: move logic into a service,
  replace `res.status(400).json({...})` with `throw badRequest(...)`, swap the route file
  to `handler(...)`, then delete the controller function.

## 7. Roadmap

### 7.1 Phase 1 - public surface (shipped)

- [x] `src/app/p/[slug]/page.js` - server-rendered profile, `generateMetadata` for social
      cards (replaces `renderSocialPreviewOrRedirect`), `?src=qr` attribution.
- [x] `src/app/r/[slug]/route.js` - fast redirect honouring `qrRedirectMode`
      (`smart_review` → `/p/slug`, `direct_google`, `whatsapp`, `website`, `custom`).
- [x] `src/app/api/qrcodes/[code]/route.js` fallback so an unassigned printed card still
      resolves and increments `scanCount`.
- [x] `robots.txt` + `sitemap.xml` via `app/robots.js` and `app/sitemap.js`.
- [x] Port `PublicProfilePage` + `ReviewAssistantModal` from the old client
      (`src/components/profile/*`, plus on-scan asset activation).

### 7.2 Phase 2 - authenticated app

- [x] `(auth)` group: `/login` and `/register` with `AuthProvider` (client context, JWT in
      `localStorage` mirrored to a cookie so server components can read it). `/register` is now
      an access-info page - self-signup is closed, accounts come from the admin console.
- [x] `(dashboard)` group shell: guarded layout + sidebar (overview, businesses, profile, QR,
      reviews, analytics, billing).
- [x] Dashboard overview reads `/api/businesses` through `src/lib/client/api.js`.
- [x] Design-system primitives for the new brand tokens: `Button`, `Input`/`Textarea`,
      `Card`/`StatCard`, `Badge`.
- [x] Remaining dashboard pages: businesses switcher, profile editor, QR assets, review drafts, analytics, billing.
- [x] Growth Suite: 3D Acrylic/PVC Mockup previewer, Bulk A4 Print Sheet PDF with cut-marks & bleed, Web NFC direct tap writer, Direct Google Places sync (`/p/[slug]` live ratings & reviews), and Owner 1-click AI Reply Assistant + auto-reply queue.
- [ ] Server components read directly from services where possible; keep `'use client'`
      only for interactive islands.

### 7.3 Phase 3 - admin console

- [x] `/admin` shell: guarded `(admin)` layout, overview metrics, account provisioning
      (`POST /api/admin/users`), suspend/activate, per-user password reset, own password change.
- [x] `/admin` full console: sidebar shell with active business switcher, businesses directory (pairing ID, Link QR, Select/Edit/Delete), onboarding & custom HTML/CSS/JS studio (`/admin/onboarding`), accounts, QR & NFC registry (groups cards, vendor CSV export, PNG/SVG ZIP format modal), 20-pattern + interactive overlay card studio (`/admin/studio`), audit log, drag-and-drop AI waterfall settings.
- [x] Business onboarding wizard (create owner + business + first QR in one flow).
- [x] Bulk QR registry UI (generate, group, assign by code, move to group, ZIP download, retire).
- [x] Card studio page: prompt generation, artwork render with baked QR, Google profile scrape.
      (`cardCompositor` stays server-side; the page is the admin view.)

### 7.4 Phase 4 - refactor the bridge away

- [ ] `profileController` → `profileService` (largest win: it owns the public contract).
- [ ] `reviewController` → thin calls into the existing `aiReviewService`.
- [ ] `bulkQrController` → `qrRegistryService` (741 lines, worth splitting by operation).
- [ ] `adminController` → split into `adminService`, `standService`, `aiSettingsService`.
- [ ] Delete `expressBridge.js` once nothing imports it.

### 7.5 Phase 5 - hardening

- [ ] Move rate limiting to Redis (current limiter is per-instance memory).
- [ ] Zod (or equivalent) validation on every request body.
- [ ] Swap the placeholder Razorpay flow for real checkout + webhook reconciliation.
- [ ] Uploads: move from local disk to S3/R2 so Vercel deploys keep working.
- [ ] Structured logging + error reporting.
- [ ] Seed script (`npm run seed`) creating a super admin, three plans and a demo business.

## 8. Decisions already made

| Decision | Why | Alternative rejected |
| --- | --- | --- |
| Single Next.js app, one deployment | Public profile, dashboard and admin share the same data layer and deploy unit | Keeping Express + Vite side by side |
| JavaScript, no TypeScript | 28k lines of existing JS; typing is a separate project | Half-typed codebase |
| `expressRoute()` bridge for legacy controllers | Parity in hours instead of weeks, zero behaviour drift | Big-bang rewrite of 3k lines |
| Uploads under `<cwd>/uploads` served by a route handler | Works with `next start` and containers alike | `public/uploads` (not written at runtime on Vercel) |
| Model names kept identical (`Business`, `QrCodeAsset`, ...) | Existing collections and indexes keep working | Renaming collections |
| Own database (`MONGODB_URI` → own db name) | OutPresence is a separate product; no cross-app bleed | Sharing the old `GoogleSaas` db |

## 9. Environment

Copy `.env.example` → `.env.local`, then fill in:

- `MONGODB_URI` - OutPresence's own database. The previous FuseRank deployment pointed at an
  unreachable host; re-point this at the live MongoDB server before expecting any data.
- `JWT_SECRET` - long random string, must differ per environment.
- `NEXT_PUBLIC_APP_URL` / `APP_URL` / `CLIENT_URL` - the public origin; used for absolute
  asset URLs and QR destinations.
- `OPENAI_API_KEY` (+ `OPENAI_MODEL`, `GEMINI_API_KEY`) - review generation. Provider keys
  can also be managed at runtime through `/api/admin/ai-settings`.
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` - billing.

## 10. Definition of a finished task

1. `npm run build` passes.
2. The endpoint or page is reachable and returns the documented envelope.
3. Tenant isolation still holds for the touched route.
4. `plan.md` reflects any new phase, decision or endpoint.
5. Work is committed in small focused commits and pushed to `origin/main`.
