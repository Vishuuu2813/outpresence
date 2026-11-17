# Contributing

Thanks for picking this up. OutPresence is a working product being re-platformed from
an older Express + Vite codebase, so a few rules matter more than usual.

New here? Read in this order:

1. [`docs/SETUP.md`](docs/SETUP.md) - get it running locally
2. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) - how requests flow
3. [`plan.md`](plan.md) - what is done, what is next
4. [`AGENTS.md`](AGENTS.md) - conventions for human and AI contributors
5. [`docs/BOOTSTRAP_PROMPT.md`](docs/BOOTSTRAP_PROMPT.md) - if you work with an AI agent

---

## Workflow

```bash
git clone https://github.com/Vishuuu2813/outpresence.git
cd outpresence
npm install
cp .env.example .env.local     # fill MONGODB_URI + JWT_SECRET
npm run seed
npm run dev
```

Branch off `main`, keep the branch alive only as long as the change:

```bash
git switch -c feat/public-profile-page
```

---

## Commits

One logical change per commit, conventional prefix, imperative subject under ~72 chars,
and a body that explains **why** (symptom or reason), not what the diff already shows.

```
feat(public): render the profile page server-side

The old Express handler redirected crawlers to the Google review URL, so
social previews had no title or image. The Next page resolves the slug
(with previousSlugs fallback) and emits generateMetadata.
```

| Prefix     | Use for                                    |
| ---------- | ------------------------------------------ |
| `feat`     | New user-visible capability                |
| `fix`      | Bug fix, build fix, broken behaviour       |
| `docs`     | Markdown only                              |
| `refactor` | Behaviour-preserving restructure           |
| `chore`    | Tooling, dependencies, ignore rules        |
| `perf`     | Measured improvement                       |

Stage explicit paths (`git add src/app/api/... plan.md`); avoid `git add -A` so ignored
or unrelated files cannot slip in. Push after each commit - a change is not delivered
until it is on `origin/main`.

---

## Before you open a PR

- [ ] `npm run build` passes with no new warnings
- [ ] The endpoint/page was exercised manually (not just compiled)
- [ ] Tenant isolation checked with a second user, if the change touches business data
- [ ] `plan.md` checkbox ticked, and `docs/ARCHITECTURE.md` updated if the endpoint map changed
- [ ] No `.env*`, secrets, `node_modules/`, `uploads/` or `public/generated/` in the diff
- [ ] Response shape unchanged, or the UI was updated in the same PR

Fill in the PR template - it asks for the same list.

---

## Code conventions

- ESM only, `@/` path alias, no CommonJS `require` in new files.
- JavaScript, not TypeScript. JSDoc where a shape is not obvious.
- Business logic belongs in `src/services/**`. Route handlers stay ~10 lines and contain
  no `try/catch` - `handler()` in `src/lib/http.js` owns error mapping.
- Always return `success(...)`; throw `badRequest()` / `unauthorized()` / `forbidden()` /
  `notFound()` instead of returning hand-rolled error JSON.
- Every `businessId`-scoped read/write goes through `requireTenant()`.
- `src/lib/expressBridge.js` is frozen. Do not add new features behind it; migrate the
  area you are already editing to a service + thin handler.
- Strings that represent roles, statuses or enums live in `src/constants/index.js`.

---

## Things that must never break

1. **Printed cards keep working.** Renames append to `previousSlugs`; unassigned
   `QrCodeAsset`s resolve through the permanent id instead of 404-ing.
2. **Tenants stay isolated.** A `business_owner` can never read or mutate another
   owner's business, drafts or analytics. `super_admin` is the only bypass.
3. **Secrets stay out of git.** `.env.local` only; new variables go into
   `src/lib/env.js` + `.env.example` + the table in `docs/SETUP.md` in the same commit.

---

## Reporting bugs

Use the issue template and include: what you expected, what happened, the exact request
(path + method) and the response body, your Node version, and whether Mongo is local or
Atlas. A failing `npm run build` log beats a screenshot of the console.
