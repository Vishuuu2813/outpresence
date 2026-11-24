# AGENTS.md - working rules for OutPresence

Read `START.md` first: it states what already works, what is left, and the exact prompt that
resumes the build. Then `plan.md` (product definition, endpoint map, roadmap) and
`docs/ARCHITECTURE.md` (how a request flows).

## Specialist skill ecosystem

Before using any specialist design, animation, codebase-graph or engineering-workflow skill,
read `.agents/skill-ecosystem.yaml` and `.agents/SKILL-ROUTING.md`. Use only exact IDs listed in
`ENABLED_SKILL_IDS` while `ECOSYSTEM_STATUS: ENABLED`. If either file is missing, disabled or does
not allow-list the ID, continue with the normal workflow. UI/UX Pro Max is excluded and must not
be used.

At the start of every task, classify the request against `.agents/SKILL-ROUTING.md` section 5 before
choosing tools. One primary skill at most; if no enabled ID matches, use no ecosystem skill.
For user-facing frontend work, the design families are the primary owners; Matt and Graphify
are support only. One design owner at a time, with conditional support for critique, motion or mobile.
For cross-file structure questions, query `graphify-out/graph.json` before broad search.

After any change to source or docs that should appear in the graph, run `graphify update .` before
reporting the task complete. Config-only or dependency-only changes do not need a rebuild.

If the user explicitly names a skill for one task, use it for that task only. Do not edit
`.agents/skill-ecosystem.yaml`, `.agents/skills.json`, or `opencode.json` to make that one-off
choice permanent. UI/UX Pro Max remains excluded.

## Commands

```bash
npm install          # once
npm run dev          # http://localhost:5173
npm run build        # must pass before any commit is considered done
npm start            # production server
npm run seed         # idempotent plans (+ super admin via SEED_ADMIN_PASSWORD)
```

## Where things live

- New endpoint: `src/services/<domain>Service.js` + `src/app/api/<path>/route.js`.
  Route handler shape:

  ```js
  import { handler, success, readJson } from '@/lib/http.js';
  import { requireUser } from '@/lib/auth.js';

  export const GET = handler(async (request) => {
    const user = await requireUser(request);
    return success(await listThings(user));
  });
  ```

- Business rules never live in a route file. Route = parse, guard, call service, return.
- `src/controllers/*` is the legacy Express layer. It is wired through
  `src/lib/expressBridge.js`. Fix bugs there, but do not add features there - write a service.
- `src/models/*` owns the data contract. Renaming a field means migrating data first.
- Client-only code (hooks, context, canvas) must start with `'use client'`.

## Conventions

- ESM everywhere, `.js` extensions in relative imports, `@/` alias for `src/`.
- Errors: `throw badRequest('...')`, `unauthorized()`, `forbidden()`, `notFound()`,
  `new ApiError(message, status)`. Never hand-roll an error response.
- Response envelope is fixed: `{ success: true, data, message?, count? }` or
  `{ success: false, error: { message, details? } }`. Do not invent new shapes.
- Auth stays JWT in `Authorization: Bearer`. Guards: `requireUser`, `requireSuperAdmin`,
  `requireTenant(request, businessId, user)`.
- Every business-scoped route must enforce tenant isolation.
- Comments: sparse, and only when they explain a decision (why, not what).

## Agent skills

### Issue tracker

Local markdown under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

## Guardrails

- Never commit `.env*` files. Secrets only in `.env.local`.
- Never remove the slug history logic in `businessService.updateBusiness` - printed QR codes
  depend on it.
- Never make model collection names configurable per environment; production data is live.
- `npm run build` must pass. If a ported controller breaks the build, fix it rather than
  excluding the route.
- After finishing a logical change: commit with a `feat:` / `fix:` / `docs:` prefix naming the
  area, and push to `origin/main`.
- Keep `plan.md` true. A feature is not done until its checkbox is ticked in the same commit.
- New env var: update `src/lib/env.js`, `.env.example` and the table in `docs/SETUP.md` together.
- No separate Express server, no `pages/` directory, no TypeScript migration mid-task.
