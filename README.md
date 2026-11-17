# OutPresence

Reputation and presence platform for local businesses: a public profile per business, an AI
review assistant that turns guests into published Google reviews, printable QR/NFC assets and
owner analytics.

Built with **Next.js 15 (App Router) + MongoDB/Mongoose**, Tailwind CSS, and a JWT-secured
multi-tenant API.

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in MONGODB_URI and JWT_SECRET
npm run dev                    # http://localhost:3000
```

Check the API is alive:

```bash
curl http://localhost:3000/api/health
```

## Scripts

| Script          | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Next dev server with hot reload        |
| `npm run build` | Production build (must pass)           |
| `npm start`     | Serve the production build             |
| `npm run seed`  | Seed plans + a super admin (planned)   |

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

## Project structure

```
src/app          routes (pages + API route handlers)
src/components   shared UI
src/controllers  legacy Express controllers (bridged - see plan.md §6)
src/lib          env, db, auth, http helpers, adapters, utils
src/models       Mongoose schemas
src/services     business logic
uploads/         runtime files (git-ignored)
```

## Environment variables

See [`.env.example`](./.env.example). The important ones:

- `MONGODB_URI` - OutPresence's own database.
- `JWT_SECRET` / `JWT_EXPIRES_IN` - API tokens.
- `NEXT_PUBLIC_APP_URL` / `APP_URL` - public origin used for absolute asset + QR URLs.
- `OPENAI_API_KEY`, `OPENAI_MODEL`, `GEMINI_API_KEY` - review generation.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` - billing.

Never commit a real `.env` file.
