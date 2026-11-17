# OutPresence

> **Starting here?** Read [`START.md`](START.md) first - it states where the build stands and
> contains the one-line prompt that resumes work. Then `plan.md` for the roadmap.

Reputation and presence platform for local businesses: a public profile per business, an AI
review assistant that turns guests into published Google reviews, printable QR/NFC assets and
owner analytics.

Built with **Next.js 15 (App Router) + MongoDB/Mongoose**, Tailwind CSS, and a JWT-secured
multi-tenant API.

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in MONGODB_URI and JWT_SECRET
npm run seed                   # plans (+ super admin if SEED_ADMIN_PASSWORD is set)
npm run dev                    # http://localhost:3000
```

Check the API is alive:

```bash
curl http://localhost:3000/api/health
```

Full walkthrough, env reference and troubleshooting: [`docs/SETUP.md`](docs/SETUP.md).

## Scripts

| Script          | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Next dev server with hot reload        |
| `npm run build` | Production build (must pass)           |
| `npm start`     | Serve the production build             |
| `npm run seed`  | Idempotent plans + optional super admin |

## What works today

- **Auth**: register, login, session (`/api/auth/me`), password change.
- **Businesses**: full CRUD with slug history, owner provisioning by super admin, cascade delete.
- **Public profiles**: read by slug, update from the dashboard, QR/NFC asset pairing.
- **Review assistant**: ready-review payloads, AI draft generation, copy / open-Google tracking.
- **QR**: print templates, per-business QR payload, print layouts.
- **Analytics**: public event ingestion, per-business dashboard aggregates.
- **Billing**: plans, subscription read, plan change.
- **Admin**: system overview, users, audit logs, AI settings, bulk QR registry, stand artwork
  baking, Google profile scraping.
- **Uploads**: multipart, base64 and CORS-safe image proxy.

## What is next

The marketing landing page exists; the authenticated dashboard, admin console and the public
`/p/<slug>` page still need their UI ported from the previous client. See `plan.md` for the
phased roadmap and `AGENTS.md` for repo conventions.

## Documentation

| Document                             | Read it when                                              |
| ------------------------------------ | --------------------------------------------------------- |
| [`START.md`](START.md)               | You are new here or resuming - start with this one        |
| [`plan.md`](plan.md)                 | You want to know what is done and what is next            |
| [`docs/SETUP.md`](docs/SETUP.md)     | You are running the project for the first time            |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | You are about to add an endpoint, page or model  |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | You are about to open a PR                                |
| [`AGENTS.md`](AGENTS.md)             | You are an AI agent (or reviewing one)                    |
| [`docs/BOOTSTRAP_PROMPT.md`](docs/BOOTSTRAP_PROMPT.md) | You want to resume this build in a fresh chat |

## Project structure

```
src/app          routes (pages + API route handlers)
src/components   shared UI
src/constants    roles, statuses, enums
src/controllers  legacy Express controllers (bridged - see plan.md §6)
src/lib          env, db, auth, http helpers, adapters, utils
src/models       Mongoose schemas
src/services     business logic
uploads/         runtime files (git-ignored)
scripts/         seed + one-off maintenance scripts
```

## Environment variables

See [`.env.example`](./.env.example). The important ones:

- `MONGODB_URI` - OutPresence's own database.
- `JWT_SECRET` / `JWT_EXPIRES_IN` - API tokens.
- `APP_URL` / `CLIENT_URL` - public origin used for absolute asset + QR URLs.
- `PUBLIC_PROFILE_DOMAIN` - domain printed on QR/NFC cards.
- `OPENAI_API_KEY`, `OPENAI_MODEL`, `GEMINI_API_KEY` - review generation.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` - billing.

Never commit a real `.env` file.
