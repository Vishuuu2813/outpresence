# Qoder bootstrap prompts

Copy-paste these into Qoder to reproduce this project's working setup on any machine,
with any agent, starting from zero memory. Each block is self-contained.

> **First, open the right folder.** In Qoder choose *File → Open Folder* and select the
> repository root (the folder that contains `package.json` and `plan.md`). Agents can only
> write inside the open workspace, so a wrong root means edits land in the wrong project.

---

## 1. Cold start - fresh clone, brand new chat

Use this once per machine. It sets up dependencies, env, database and proves the app
runs, in the same order every time.

```text
You are continuing the OutPresence project (Next.js 15 App Router + MongoDB/Mongoose,
JavaScript not TypeScript). The repo root is the current workspace.

Do this, in order, and stop to report if any step fails:

1. Read plan.md, AGENTS.md and docs/ARCHITECTURE.md fully before touching code.
2. Run `npm install` if node_modules is missing.
3. If .env.local does not exist, copy .env.example to .env.local and tell me to fill
   MONGODB_URI and JWT_SECRET. Do not invent credentials, do not commit .env.local.
4. Run `npm run build`. Report the route/page list and the exact error if it fails.
5. Run `npm run seed` to upsert the plans. Ask me before creating a super admin
   (needs SEED_ADMIN_PASSWORD).
6. Start `npm run dev` in the background and smoke test:
   GET /api/health, GET /, and confirm /login renders.
7. Report: build status, seed status, smoke test results, and the first unchecked item
   in plan.md section 7.
```

---

## 2. Resume - "continue exactly where it stopped"

Use this when the repo already runs and you want the agent to pick up the roadmap
without re-litigating decisions.

```text
Resume OutPresence work. Do not re-architect anything.

1. Read plan.md (especially section 7 roadmap and its checkboxes), AGENTS.md and
   docs/ARCHITECTURE.md.
2. Pick the FIRST unchecked item in plan.md section 7. State the item in one line
   before writing code.
3. Implement it following the existing pattern:
   - business logic in src/services/<area>Service.js
   - a thin src/app/api/**/route.js that only uses handler(), requireUser(),
     requireTenant() and success()
   - fixed envelope { success, data, message? } / { success:false, error:{message} }
   - no try/catch inside route files, no Express server, no TypeScript
   - never break slug history (previousSlugs) or tenant isolation
   - do not add new features behind src/lib/expressBridge.js
4. Tick the checkbox in plan.md in the same commit and update docs/ if the endpoint
   map changed.
5. Run `npm run build`. Only commit when it passes.
6. Commit in small focused commits (feat: / fix: / docs:), stage explicit paths,
   then `git push origin main`. A task is finished only when it is on origin/main.
7. Report what shipped, what the next unchecked item is, and anything I must do
   manually (env vars, Mongo, dashboards).
```

---

## 3. Phase prompts

Paste one of these when you want a specific chunk of the roadmap rather than "the next
thing". They match plan.md section 7.

**Phase 1 - public surface (do this first)**

```text
Implement plan.md section 7.1, the public surface:
- src/app/p/[slug]/page.js: server-rendered public profile, generateMetadata for
  social cards, resolves slug OR previousSlugs, records a scan event with ?src=qr
  attribution, and shows the Google review CTA.
- src/app/r/[slug]/route.js: redirect honouring qrRedirectMode (profile vs google),
  falling back to the QrCodeAsset permanent id when no business is assigned yet and
  incrementing scanCount instead of 404-ing.
- src/app/robots.js and src/app/sitemap.js generated from active businesses.
Keep the legacy /api/profiles/public/[slug] behaviour intact until the page is verified.
```

**Phase 2 - dashboard pages**

```text
Implement plan.md section 7.2. Rebuild the remaining dashboard pages against the
existing API endpoints, one page per commit: profile editor, QR assets, review drafts,
analytics, billing. Use the (dashboard) route group, src/lib/client/api.js and the
src/components/ui primitives. Every page needs loading, empty and error states.
```

**Phase 3 - admin console**

```text
Implement plan.md section 7.3: /admin overview, users, bulk QR registry and AI settings.
Super-admin only - guard server-side with requireSuperAdmin, not just in the UI.
```

**Phase 4 - retire the bridge**

```text
Implement plan.md section 7.4. Pick bridged routes one area at a time (profiles,
reviews, qr, analytics, billing, admin) and rewrite them as services + thin handlers.
Delete src/lib/expressBridge.js only when zero routes import it, and keep each area's
request/response contract unchanged so the UI does not need edits.
```

**Phase 5 - hardening**

```text
Implement plan.md section 7.5: Redis-backed rate limiting, S3/object storage for
uploads, input validation on every handler, and the test suite (health, auth,
tenant isolation, public profile resolution).
```

---

## 4. Audit / "is this actually done?"

```text
Audit OutPresence against plan.md section 10 without changing anything:
- run `npm run build` and report every warning
- list all API routes and flag any that lack auth, tenant checks or the response envelope
- list any route still importing src/lib/expressBridge.js
- confirm .env.local and uploads/ are git-ignored and no secret is tracked
- diff plan.md checkboxes against reality and list mismatches
Return a short table: item, expected, actual, severity. Do not fix anything yet.
```

---

## 5. Rules the agent must never break

These are the invariants from `AGENTS.md` - worth repeating in any prompt when the agent
starts drifting:

- Next.js 15 App Router only. No `pages/`, no separate Express server, no TypeScript migration mid-task.
- `await context.params` in every dynamic route.
- Business logic in services; route handlers stay thin.
- Every business-scoped query goes through `requireTenant`.
- Printing a card must never produce a dead link → keep `previousSlugs` and the `QrCodeAsset` fallback.
- Response envelope is fixed; the UI depends on it.
- Never commit `.env*`, `node_modules`, `uploads/`, `public/generated/`.
- `npm run build` must pass before a commit; push after each commit.

---

## 6. If the agent looks lost

- It cannot see the roadmap → tell it to read `plan.md` first, then re-ask.
- It edits the wrong project → the workspace root is wrong; reopen the repo root.
- It "fixes" the bridge by rewriting controllers → remind it: bridge is frozen, migrate to services.
- It cannot write files → the path is outside the open workspace; work inside the repo.
