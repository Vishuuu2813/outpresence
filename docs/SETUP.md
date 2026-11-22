# Local setup

Everything you need to run OutPresence on a fresh machine. Follow it top to bottom;
nothing here assumes prior knowledge of the FuseRank codebase.

---

## 1. Prerequisites

| Tool    | Version        | Why                                            |
| ------- | -------------- | ---------------------------------------------- |
| Node.js | 20.6 or newer  | `--env-file` support used by `npm run seed`     |
| npm     | 10 or newer    | workspaces are **not** used here, just plain npm |
| MongoDB | 6.0+ (local)   | or a free MongoDB Atlas cluster                 |
| Git     | any recent     |                                                 |

Optional but recommended: an OpenAI **or** Google Gemini API key. Without one the app
still runs - the AI review drafting endpoint returns a deterministic fallback draft.

---

## 2. Clone and install

```bash
git clone https://github.com/Vishuuu2813/outpresence.git
cd outpresence
npm install
```

`npm install` pulls ~240 packages (Next 15, React 19, Mongoose 8, `sharp`, `cheerio`,
`qrcode`, `jsonwebtoken`, Tailwind 3). `sharp` ships prebuilt binaries - if it fails,
see [Troubleshooting](#8-troubleshooting).

---

## 3. Environment variables

```bash
cp .env.example .env.local
```

Then open `.env.local` and set at least these two:

```ini
MONGODB_URI=mongodb://127.0.0.1:27017/outpresence
JWT_SECRET=replace-me-with-a-long-random-string
```

Generate a secret quickly:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Full reference - everything else has a sane default:

| Variable                  | Required | Default                              | Notes                                                        |
| ------------------------- | -------- | ------------------------------------ | ------------------------------------------------------------ |
| `MONGODB_URI`             | **yes**  | `mongodb://127.0.0.1:27017/outpresence` | Atlas: use the `mongodb+srv://` string                    |
| `JWT_SECRET`              | **yes**  | dev placeholder                      | Changing it invalidates every existing session              |
| `JWT_EXPIRES_IN`          | no       | `7d`                                 |                                                              |
| `APP_URL`                 | no       | `http://localhost:3000`              | Used for absolute links in emails / QR payloads              |
| `CLIENT_URL`              | no       | falls back to `APP_URL`              | CORS / redirect base for the legacy controllers              |
| `PUBLIC_PROFILE_DOMAIN`   | no       | `outpresence.app`                    | Domain printed on QR cards                                   |
| `AI_PROVIDER`             | no       | `openai`                             | `openai` or `gemini`                                         |
| `OPENAI_API_KEY`          | no       | -                                    | Enables real AI review drafts                                |
| `OPENAI_MODEL`            | no       | `gpt-4o-mini`                        |                                                              |
| `GEMINI_API_KEY`          | no       | -                                    | Used when `AI_PROVIDER=gemini`                               |
| `GOOGLE_PLACES_API_KEY`   | no       | -                                    | Enables live Google Place rating & reviews sync              |
| `RAZORPAY_KEY_ID`         | no       | -                                    | Billing screens render but checkout stays disabled           |
| `RAZORPAY_KEY_SECRET`     | no       | -                                    |                                                              |
| `RAZORPAY_WEBHOOK_SECRET` | no       | -                                    |                                                              |
| `RATE_LIMIT_*`            | no       | generous dev values                  | see `src/lib/env.js`                                         |
| `SEED_ADMIN_EMAIL`        | no       | `admin@outpresence.app`              | seed only                                                    |
| `SEED_ADMIN_PASSWORD`     | no       | -                                    | seed only; omit to skip admin creation                       |

> `.env.local` is git-ignored. Never commit it. When you add a **new** variable,
> add it to `src/lib/env.js`, `.env.example` and the table above in the same commit.

---

## 4. Seed the database

```bash
npm run seed
```

Creates/refreshes the three plans (`starter`, `growth`, `business`). It is idempotent
and never deletes data. To also create a super admin:

```bash
SEED_ADMIN_PASSWORD=changeme123 npm run seed
```

PowerShell:

```powershell
$env:SEED_ADMIN_PASSWORD="changeme123"; npm run seed
```

Expected output ends with `done`. Node prints a `MODULE_TYPELESS_PACKAGE_JSON`
warning because `src/**` is ESM while `package.json` has no `type` field (the config
files are CommonJS) - Node detects the module type and the seed runs normally. It is
noise, not a failure.

---

## 5. Run it

```bash
npm run dev      # http://localhost:3000, hot reload
```

Smoke test in this order:

1. Open <http://localhost:3000> - the landing page renders.
2. `GET /api/health` returns `{"success":true,...}` and the Mongo status.
3. Register at `/register` with a business name and Google review URL.
4. You land on `/dashboard` and the business you created is listed.
5. Log out, log back in with the seeded super admin - it redirects to `/admin`.

---

## 6. Project scripts

| Script            | What it does                                                  |
| ----------------- | ------------------------------------------------------------- |
| `npm run dev`     | Next dev server on port 3000                                   |
| `npm run build`   | Production build - **must pass before every commit**           |
| `npm start`       | Serves the production build (`next start`)                     |
| `npm run lint`    | `next lint`                                                    |
| `npm run seed`    | Idempotent plan + admin seed                                   |

---

## 7. Runtime folders

| Path               | Purpose                                                  | Committed? |
| ------------------ | -------------------------------------------------------- | ---------- |
| `uploads/`         | Runtime files written by the app (logos, cards, exports)  | no         |
| `public/uploads/`  | Same, when running behind a CDN that serves `/public`     | no         |
| `public/generated/`| QR images and composited cards                            | no         |

Both are created on demand. `/uploads/<file>` is served by
`src/app/uploads/[...path]/route.js`, which streams from disk - this is why the app
works with `next start` and in Docker, but **not** on Vercel's read-only filesystem
(see `plan.md` §7.5).

---

## 8. Troubleshooting

| Symptom                                                        | Cause / fix                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `MongooseServerSelectionError` on any request                   | Mongo not running, or `MONGODB_URI` still points at the old FuseRank host.  |
| `Invalid mongo uri`                                            | Missing `MONGODB_URI` in `.env.local` (defaults only apply to localhost).    |
| 401 on every dashboard call after a rebuild                     | `JWT_SECRET` changed - log out and log back in.                             |
| `/uploads/...` returns 404                                      | The file is not on this machine; uploads live on the disk, not in the repo.  |
| `Cannot find module 'sharp'`                                   | `npm rebuild sharp`, or install the platform binary for your OS.            |
| Port 3000 already in use                                        | `npm run dev -- -p 3001` (and update `APP_URL`).                            |
| AI drafting returns a canned template                           | No `OPENAI_API_KEY` / `GEMINI_API_KEY` set - this is the intended fallback.  |
| `MODULE_TYPELESS_PACKAGE_JSON` warning from `npm run seed`      | Expected: `src/**` is ESM, the config files are CJS. Harmless.              |
| Build fails on `await params`                                   | Next 15 requires `const { slug } = await context.params`.                   |

---

## 9. Deploying

```bash
npm run build
npm start          # binds 0.0.0.0:3000
```

- Point `MONGODB_URI` at a managed instance and set a strong `JWT_SECRET`.
- Terminate TLS at nginx/Caddy and proxy to `:3000`.
- Persist `uploads/` and `public/generated/` on a volume, or move them to S3 before
  scaling past one instance.
- The in-memory rate limiter is per-process; with more than one replica, back it with
  Redis (tracked in `plan.md` §7.5).

Read [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) next to understand how requests flow,
then [`plan.md`](../plan.md) for what is done and what is next.
