# START HERE

> **If you are an AI agent: read this file, then `plan.md`, then `docs/ARCHITECTURE.md`.
> That is enough to start working. Do not re-architect anything.**

**OutPresence** - reputation and presence platform for local businesses: a public profile
per business, an AI review assistant that turns guests into published Google reviews,
printable QR/NFC assets, and owner analytics. Multi-tenant.

| | |
| --- | --- |
| Repo | `github.com/Vishuuu2813/outpresence` (branch `main`) |
| Stack | Next.js 15 App Router in **JavaScript**, React 19, Tailwind 3, MongoDB + Mongoose 8, JWT |
| Origin | clean re-platform of the old `FuseRank` / "Google Reviews Saas" project (Express + Vite). Nothing from it was dropped: schemas, AI services, QR pipeline and admin surface were carried over. |

---

## 1. What already works

Verified by `npm run build` and manual smoke tests:

- **Landing page** (`/`), **register**, **login**, **dashboard shell** with business list.
- **Public surface**: `/p/[slug]` server-rendered profile (OpenGraph, Twitter and
  LocalBusiness JSON-LD, `?src=qr` attribution, AI review assistant), `/r/[slug]` scan
  redirect honouring `qrRedirectMode`, `/api/qrcodes/[code]` printed-card fallback,
  `robots.txt` + `sitemap.xml`. All reads go through `src/services/profileService.js`.
- **47 API routes** with full parity with the old Express server:
  - auth: register, login, me, change-password
  - businesses: list, get, create, update, delete (slug history, owner provisioning, cascade delete)
  - profiles: dashboard read/update, public read by slug, QR/NFC asset pairing
  - reviews: ready-review, AI draft generation, copy / open-Google tracking
  - qr: payload by slug, print templates, custom card, print layouts
  - analytics: public event ingest, per-business dashboard aggregates
  - billing: plans, subscription read, plan change
  - admin: overview, users, audit logs, AI settings, bulk QR registry, stand artwork, Google profile scraping
  - uploads: multipart, base64, CORS-safe proxy; files streamed from disk at `/uploads/*`
- **`npm run seed`**: idempotent plans (+ super admin via `SEED_ADMIN_PASSWORD`).
- **Docs**: `docs/SETUP.md`, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `AGENTS.md`, `plan.md`.

## 2. What is NOT built yet (this is the work)

1. Dashboard sub-pages: profile editor, QR assets, review drafts, analytics, billing
2. `/admin` console UI (users, bulk QR registry, AI settings) + card studio
3. Tests, Redis rate limiting, object storage

Details, ordering and checkboxes: `plan.md` section 7.

---

## 3. The command

Paste this into Qoder (or any agent), nothing else needed:

```text
read START.md and continue the OutPresence build
```

If you want the long form, it means this:

```text
1. Read START.md, plan.md, AGENTS.md and docs/ARCHITECTURE.md.
2. Get the project green: npm install if node_modules is missing; confirm .env.local
   exists with MONGODB_URI and JWT_SECRET (never commit it); npm run build must pass.
3. Take the FIRST unchecked item in plan.md section 7. State it in one line before coding.
4. Follow the existing pattern:
   - business logic in src/services/<area>Service.js
   - a thin src/app/api/**/route.js using handler(), requireUser(), requireTenant(), success()
   - fixed envelope { success, data } / { success:false, error:{ message } }
   - no try/catch in route files, no Express server, no TypeScript
   - never break previousSlugs (printed QR codes) or tenant isolation
5. Tick the checkbox in plan.md in the same commit; update docs/ARCHITECTURE.md if the
   endpoint map changed.
6. npm run build, then commit (feat: / fix: / docs:) staging explicit paths, then
   git push origin main. Work is done only when it is on origin/main.
7. Report: what shipped, what is next, and anything I must do manually.
```

---

## 4. First run on a new machine

```bash
git clone https://github.com/Vishuuu2813/outpresence.git
cd outpresence
npm install
cp .env.example .env.local      # fill MONGODB_URI and JWT_SECRET
npm run seed
npm run dev                     # http://localhost:5173
```

Smoke test: `GET /api/health` returns `{"success":true,...}`, `/` renders the landing
page, `/register` creates an owner and lands on `/dashboard`.
Everything else (env table, troubleshooting, deploy): `docs/SETUP.md`.

---

## 5. Ground rules

- Next.js 15 App Router only. No `pages/`, no separate Express server, no TS migration mid-task.
- `await context.params` in every dynamic route.
- Business logic in services; route handlers stay ~10 lines and never contain `try/catch`.
- Every business-scoped query goes through `requireTenant`.
- `src/lib/expressBridge.js` is frozen: fix bugs there, but new features go in a service.
- Never commit `.env*`, `node_modules/`, `uploads/`, `public/generated/`.
- `npm run build` must pass before a commit; push after each commit.

---

## 6. Where things are

```
src/app            pages + API route handlers
src/services       business logic            <- new code goes here
src/controllers    legacy Express layer, bridged (do not extend)
src/models         Mongoose schemas (10)
src/lib            env, mongo, auth guards, http envelope, rate limit, bridge
src/components     UI primitives, auth provider, dashboard chrome
src/constants      roles, statuses, enums
docs/              SETUP, ARCHITECTURE, BOOTSTRAP_PROMPT
scripts/           seed.mjs
uploads/           runtime files (git-ignored)
```

---

## 7. Truth sources

| File | Answers |
| --- | --- |
| `START.md` (this file) | Where the project stands and what to do next |
| `plan.md` | Product definition, endpoint map, phased roadmap with checkboxes |
| `docs/ARCHITECTURE.md` | Request lifecycle, guards, data model, how to add a feature |
| `docs/SETUP.md` | First run, env reference, troubleshooting, deploy |
| `docs/BOOTSTRAP_PROMPT.md` | Longer cold-start / per-phase prompts |
| `AGENTS.md` | Hard rules for anyone (human or AI) editing this repo |
| `CONTRIBUTING.md` | Branch, commit and PR checklist |

Keep this file honest: when a section-2 item ships, move it to section 1 in the same commit.
