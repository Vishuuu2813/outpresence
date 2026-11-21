# Specialist Skill Routing - OutPresence

**Status:** ENABLED
**Registry:** `.agents/skill-ecosystem.yaml`
**Setup version:** 4.0
**Last updated:** 2026-11-21

This file is the human-readable routing guide for the six-family specialist skill ecosystem.
It does not replace the project's engineering rules. It tells an agent which specialist skill,
if any, owns a deliverable, and when to use no ecosystem skill at all.

## 1. Global-first rule

The skill packages are installed once on the workstation:

- Codex reads portable skills from `~/.agents/skills/` and the Matt Pocock plugin from
  `mattpocock-skills@mattpocock`.
- Antigravity reads global skills from `~/.gemini/config/skills/`.
- OpenCode is not installed on this workstation, so no OpenCode discovery or filter is claimed.

Global presence is not project activation. This repository activates only the IDs in
`ENABLED_SKILL_IDS`. A second project needs its own registry and routing guide; it must reuse
the global packages rather than copying them.

UI/UX Pro Max is globally present but excluded. Never select it, invoke it, route to it, or use
it as a fallback.

## 2. Project authorities take precedence

Read these before doing product work, and let them override any vendor skill advice:

1. `START.md` - what works, what is left, and the instruction not to re-architect.
2. `plan.md` - product definition, endpoint map, roadmap; tick the checkbox in the same change.
3. `docs/ARCHITECTURE.md` - request flow and layering.
4. `AGENTS.md` - route/service split, response envelope, auth guards, tenant isolation,
   ESM/JavaScript conventions, build and environment rules.
5. `docs/SETUP.md`, `package.json`, `CONTRIBUTING.md` - setup, scripts, contribution rules.

Non-negotiable project constraints:

- Next.js 15 App Router in JavaScript. No TypeScript migration mid-task.
- Business rules live in `src/services/*`; routes parse, guard, call a service, return.
- `src/controllers/*` is legacy; fix bugs there, do not add features there.
- Errors and responses use the existing `ApiError` and `{ success, data }` envelope.
- Every business-scoped route enforces tenant isolation.
- `npm run build` must pass before a change is considered done.
- Never commit `.env*` files. Never remove slug history. Never make collection names
  environment-configurable.

## 3. Gate check before any specialist skill

1. Read `.agents/skill-ecosystem.yaml`.
2. If `ECOSYSTEM_STATUS` is not `ENABLED`, stop; use the normal workflow.
3. Match the task to one canonical ID in `ENABLED_SKILL_IDS`.
4. Read the complete installed `SKILL.md` and only the references it calls for.
5. Apply the project authorities above. A vendor workflow never overrides them.

Codex runtime names: Matt Pocock plugin skills are namespaced as
`mattpocock-skills:<canonical-id>`. The canonical ID is the part after the colon. Loose Codex
skills under `~/.agents/skills/` use the canonical folder name.

Antigravity runtime names: the folder name equals the canonical ID. `.agents/skills.json`
hides non-enabled ecosystem IDs for this workspace.

## 4. Enabled skills

### Anthropic Frontend Design

| ID | Use for |
| --- | --- |
| `frontend-design` | Design-led creation or redesign when the visual direction itself must be established. |

Global paths: `~/.agents/skills/frontend-design/SKILL.md` (Codex),
`~/.gemini/config/skills/frontend-design/SKILL.md` (Antigravity).

### Taste

| ID | Use for |
| --- | --- |
| `design-taste-frontend` | High-quality visual execution when an approved direction exists; redesign of existing pages with the current Taste dials. |

Global paths: `~/.agents/skills/design-taste-frontend/SKILL.md` (Codex),
`~/.gemini/config/skills/design-taste-frontend/SKILL.md` (Antigravity).

Do not run Taste and Anthropic as competing co-owners of the same visual deliverable.

### Impeccable

| ID | Use for |
| --- | --- |
| `impeccable` | Critique, UI audit, targeted refinement, accessibility/responsive/performance review of an existing interface. |

Global paths: `~/.agents/skills/impeccable/SKILL.md` (Codex),
`~/.gemini/config/skills/impeccable/SKILL.md` (Antigravity).

Impeccable is normally the critique layer after implementation, not the primary builder.

### Emil Kowalski Skills

| ID | Use for |
| --- | --- |
| `emil-design-eng` | General component polish and interaction judgement when no narrower Emil skill fits. |
| `animate` | Build a specific web animation or transition. |
| `choreograph` | Coordinate several elements that form one motion sequence. |
| `review-animations` | Strict review of existing motion code or a motion diff. |
| `improve-animations` | Prioritised, read-only audit of an app's motion. |
| `find-animation-opportunities` | Find places that should animate and reject places that should not. |
| `remove-animations` | Subtract unnecessary motion without adding new motion. |
| `animation-performance` | Diagnose jank, dropped frames and property/thread choices. |
| `animation-vocabulary` | Turn a vague motion description into a precise term. |
| `gestures` | Drag, swipe, sheet and other direct-manipulation interactions. |
| `mobile-native` | Mobile-web touch, safe areas, viewport, tap and input behaviour. |
| `break-ui` | Stress-test with long labels, empty data, huge counts and awkward content. |
| `pick-ui-library` | Choose a component, toast, drawer, chart or state library. |

Global paths: `~/.agents/skills/<id>/SKILL.md` (Codex),
`~/.gemini/config/skills/<id>/SKILL.md` (Antigravity).

Not enabled in this project: `animate-expo`, `apple-design`, `ask-emil`, `ask-sonner`,
`learn-taste`, `write-swift`, and `prototype` (the name collides between Emil and Matt, so
neither is enabled here).

### Graphify

| ID | Use for |
| --- | --- |
| `graphify` | Graph-informed exploration of cross-file relationships, imports, calls and architecture. |

Global paths: `~/.agents/skills/graphify/SKILL.md` (Codex),
`~/.gemini/config/skills/graphify/SKILL.md` (Antigravity); CLI `graphify 0.9.103`.

No project graph exists yet. Query a current graph first; build or refresh one only when the
task needs it, and treat graph output as evidence to verify against source.

### Matt Pocock Skills

| ID | Use for |
| --- | --- |
| `grill-with-docs` | Clarify uncertain requirements and build domain understanding. **Antigravity only in this workspace.** |
| `to-spec` | Turn settled discussion into a technical spec. **Antigravity only in this workspace.** |
| `to-tickets` | Split a spec into dependent work units. **Antigravity only in this workspace.** |
| `implement` | Implement an approved, scoped task. **Antigravity only in this workspace.** |
| `implement-spec` | Implement an approved spec or ticket plan. **Antigravity only in this workspace.** |
| `diagnosing-bugs` | Structured diagnosis of difficult bugs and performance regressions. |
| `tdd` | Red-green-refactor for testable behaviour. |
| `domain-modeling` | Sharpen domain language, entities and rules; update glossary/ADR only when asked. |
| `codebase-design` | Deep modules, interfaces and seams. |
| `code-review` | Review a defined diff against standards and the originating spec. |
| `research` | Investigate against primary sources and record findings. |
| `wayfinder` | Map large multi-session work and dependencies. **Antigravity only in this workspace.** |

Codex exposes only model-invoked Matt skills in its rendered skill list (verified with the installed CLI). The six workflows marked
**Antigravity only** are user-invoked; Codex does not offer them to the model. On Codex, use the
normal project workflow for those steps, or ask the user to invoke the workflow explicitly.

Global paths: Codex plugin `mattpocock-skills@mattpocock` (cache 1.3.2);
Antigravity `~/.gemini/config/skills/<id>/SKILL.md`.

Not enabled in this project: `ask-matt`, `grill-me`, `grilling`, `handoff`,
`improve-codebase-architecture`, `pr`, `retro`, `setup-matt-pocock-skills`, `teach`,
`to-questionnaire`, `triage`, `wait-what`, `wizard`, `writing-for-agents`, `prototype`.

`prototype` is excluded because Emil and Matt both publish that exact ID. Do not guess which one is meant;
ask for a one-off prototype explicitly if you need one.

## 5. Routing matrix

| Deliverable | Primary owner | Conditional support | Bypass / negative trigger |
| --- | --- | --- | --- |
| Redesign the landing page or public profile with no approved visual direction | Anthropic `frontend-design` | Impeccable critique after; Emil motion only if motion is part of the brief | Do not co-own with Taste; do not use for a small CSS fix |
| Implement an approved visual direction for dashboard, admin console or card studio | Taste `design-taste-frontend` | Impeccable critique; Emil motion | Do not use when the direction itself is still undecided |
| Critique an existing screen or flow | Impeccable `impeccable` | Emil `break-ui` for awkward content; Matt `code-review` only for code correctness | Not a code review; not a redesign unless approved |
| Accessibility, responsive or performance UI audit | Impeccable `impeccable` | Emil `mobile-native`, `break-ui`, `animation-performance`; Matt `tdd` for regression tests | Do not claim one audit covers every dimension |
| Add a purposeful animation or transition | Emil `animate` | `choreograph` for several elements; `animation-performance` if jank appears | Do not animate decoration or high-frequency surfaces |
| Review existing motion | Emil `review-animations` | Matt `code-review` for non-motion code | Impeccable critique is not a motion review |
| App-wide motion audit | Emil `improve-animations` | `find-animation-opportunities` or `remove-animations` if the audit calls for it | Do not add motion everywhere |
| Diagnose animation jank | Emil `animation-performance` | Matt `diagnosing-bugs` for runtime diagnosis | Do not start a redesign |
| Mobile public profile feels wrong on a phone | Emil `mobile-native` | Impeccable audit; `animate` only for motion | Not for React Native/Expo |
| Drag, swipe, sheet or direct-manipulation interaction | Emil `gestures` | Matt workflow if feature scope is broad | Do not use a generic design skill as sole owner |
| Stress-test QR cards, long business names, empty reviews or huge counts | Emil `break-ui` | Matt `tdd` for regression coverage | Not a replacement for unit/integration tests |
| Choose a component, toast, chart or drawer library | Emil `pick-ui-library` | Matt `research` for external claims | Do not install a dependency without approval |
| Requirements are unclear (billing, analytics, admin permissions) | Matt `grill-with-docs` | Graphify if existing relationships matter | Do not interview settled requirements |
| Turn settled discussion into a spec | Matt `to-spec` | Graphify to verify implementation facts | Do not invent missing decisions |
| Split a spec into work units | Matt `to-tickets` | `wayfinder` for a multi-session roadmap | Do not create external tickets without approval |
| Implement an approved feature or spec | Matt `implement` or `implement-spec` | Design/Emil only for a distinct UI deliverable | Do not make unapproved architecture changes |
| Difficult bug or performance regression | Matt `diagnosing-bugs` | Graphify for cross-file tracing; Emil for animation-specific issues | Do not use visual skills for backend-only bugs |
| Code review | Matt `code-review` | Emil `review-animations` for a separate motion review | Impeccable is not code review |
| Understand a cross-file relationship | Graphify `graphify` | Matt architecture skills only if requested | Do not rebuild a graph without reason |
| Large multi-session build | Matt `wayfinder` | `to-spec`, `to-tickets` | Do not use it for a one-file change |
| Pure backend, Mongo, JWT, CI, seed or infrastructure | No ecosystem skill; use normal project workflow | Matt `diagnosing-bugs`, `tdd` or `code-review` when their exact problem exists | No design, Taste, Impeccable or Emil routing |
| Simple CSS/JS fix that does not change the design | No ecosystem skill by default | One narrow skill only if the task truly matches its trigger | Do not run a design stack for a typo or spacing fix |

On Codex, the six Antigravity-only Matt workflows are not model-visible. Use the normal
project workflow for those steps, or ask the user to invoke the workflow explicitly.

## 6. Family workflows

### Anthropic Frontend Design

1. Read the brief, `START.md`, `plan.md`, `docs/ARCHITECTURE.md` and the current implementation.
2. Identify what must remain unchanged.
3. Establish one deliberate visual direction appropriate to OutPresence: local-business trust,
   reputation, printable QR/NFC assets, owner analytics. Avoid generic SaaS defaults.
4. State hierarchy, layout, typography, palette, density, responsive behaviour and interaction
   intent.
5. Implement in the existing Next.js/Tailwind conventions and components.
6. Review the rendered result at desktop and mobile widths, including focus, reduced motion and
   accessibility.
7. Report what was and was not verified.

Boundary: owns design-led direction and implementation; not backend, specialised motion review
or code review.

### Taste

1. Read the current `SKILL.md`, design dials and references.
2. Infer the design language from OutPresence's actual brief and authorities; do not maximise
   variance, motion or density blindly.
3. Respect existing brand, typography, colour, component and accessibility constraints.
4. Apply the skill's pre-flight and redesign-audit steps where relevant.
5. Do not introduce GSAP or another dependency without checking `package.json` and asking.
6. Treat generated images as reference assets, not production code.
7. Verify at relevant viewport sizes and inspect runtime errors.

Boundary: owns visual execution when selected; does not override an approved Anthropic
direction, Impeccable findings, existing tokens or product requirements.

### Impeccable

1. Select the narrowest command: critique, audit, polish, harden, clarify, bolder, quieter,
   animate, document or extract.
2. Read the current interface and the project design/architecture authorities.
3. Produce findings grounded in the actual rendering, not assumptions.
4. Refine only the approved surface.
5. Do not create or overwrite `DESIGN.md`, `PRODUCT.md` or token docs during routine work.
   Initializers are a separate, approved project step.

Boundary: owns critique, audit and targeted refinement; not general code review or
business-logic correctness.

### Emil

1. Select the narrowest skill matching the actual interaction deliverable.
2. Read its full `SKILL.md` and relevant references.
3. Inspect existing motion libraries, tokens, reduced-motion handling and component patterns.
4. Prefer purposeful motion; do not animate merely because a skill exists.
5. Consider trigger, duration, easing, properties, interruption, reduced motion, performance and
   touch/keyboard behaviour.
6. For audits, produce prioritised findings before a large implementation batch.
7. Verify actual browser/runtime behaviour where possible; authored examples and self-review do
   not prove production interaction works.
8. Keep scope to the approved component or surface.

Boundary: owns motion, interaction engineering, UI prototypes and UI stress cases; not overall
product UX or backend correctness.

### Graphify

1. Confirm the repository root and Graphify version.
2. Inspect graph metadata, source manifest, ignore rules and freshness.
3. Query an existing current graph first.
4. Validate important graph-derived claims against source files.
5. Build or update only when required and approved; generation writes project artifacts.
6. Do not enable semantic/LLM enrichment, external providers, telemetry overrides, hooks or
   watchers without explicit approval.

Boundary: owns graph-informed exploration; not requirements, design decisions, implementation
or final correctness.

### Matt Pocock

1. Select the workflow by deliverable and uncertainty, not task size alone.
2. Use `grill-with-docs` only when requirements or domain understanding genuinely need work.
3. Use `to-spec` after decisions are stable; do not invent missing decisions.
4. Use `to-tickets` when work needs multiple dependent units.
5. Use `implement`/`implement-spec` only after scope approval.
6. Use TDD, diagnosis, domain modelling, codebase design and code review only when their specific
   problem exists.
7. Inspect scripts for branch/worktree/commit/tracker side effects. External writes and
   consequential Git operations require approval.
8. Review the actual intended diff, including uncommitted work when relevant.
9. Preserve existing templates, glossary, ADRs and domain docs.

Boundary: owns engineering process and technical correctness; not visual art direction or
motion taste.

## 7. OutPresence-specific examples

- **"Build the profile editor sub-page."** Start with Matt `implement` if the scope is settled;
  use Taste only if the visual direction is also being designed. Use Impeccable for a critique
  after it renders.
- **"Redesign the landing page."** Anthropic `frontend-design` is primary. Add Impeccable
  critique after implementation. Add Emil only if the new direction includes purposeful motion.
- **"The QR card studio feels janky."** Emil `animation-performance`. If the cause is a React
  state or data bug, switch to Matt `diagnosing-bugs`.
- **"Long business names break the public profile."** Emil `break-ui`, then fix the layout in
  the existing components. Add Matt `tdd` only if there is a testable regression.
- **"Why does deleting a business also delete its QR codes?"** Graphify for the relationship
  trace if needed, then normal source inspection; Matt `code-review` if a diff is involved. No
  design skill.
- **"Add Redis rate limiting."** No ecosystem skill; it is backend infrastructure. Use the
  normal workflow and update `docs/SETUP.md`/`.env.example` if a new variable appears.
- **"The admin console needs a spec."** Matt `grill-with-docs`, then `to-spec`, then
  `to-tickets`, then `implement-spec`. Do not create external tracker items without approval.

## 8. No-skill path

Use the normal project workflow, with no ecosystem skill, when:

- the work is backend, database, auth, CI, seed, deployment or infrastructure only;
- the change is a small CSS/JS fix that does not reconsider the design;
- the task is a simple file lookup that does not need a graph;
- the registry is missing, disabled, invalid or does not list the ID;
- the requested skill is not available to the current agent.

The no-skill path still obeys `AGENTS.md` and `plan.md`.

## 9. Validation and evidence

Report evidence honestly, at the level actually reached:

| Level | Claim | Evidence |
| --- | --- | --- |
| E0 | Package present | Exact folder/plugin path and complete files |
| E1 | Agent discovers it | Codex skill listing or Antigravity Customizations panel |
| E2 | Project opt-in detected | Registry read and ID matched |
| E3 | Routing correct | A blind task selected the expected primary owner |
| E4 | Skill activated | The skill body/references were actually loaded |
| E5 | Procedure followed | The workflow and project constraints were used |
| E6 | Output quality acceptable | The deliverable meets acceptance criteria |
| E7 | Execution verified | Build, tests, browser or runtime checks actually ran |

Do not report package presence as discovery, discovery as activation, or activation as output
quality. If a target agent could not be launched or inspected, report `DISCOVERY_UNVERIFIED`.

Run negative checks too: a non-enabled ecosystem ID must not be selected, and UI/UX Pro Max must
never be selected.

## 10. Platform status and maintenance

- **Codex:** behavioural gate only. Non-enabled global skills may still appear in the available
  skill list; the agent must not invoke them. No `.codex/config.toml` skill filter was created.
  Verified discovery: 23 of 29 enabled IDs appear in the rendered prompt input. The six
  Antigravity-only Matt workflows are not model-visible in Codex.
- **Antigravity:** `.agents/skills.json` excludes non-enabled ecosystem IDs and UI/UX Pro Max.
  Verify the Customizations panel in a fresh workspace before claiming E1.
- **OpenCode:** not installed; no `opencode.json` and no discovery claim.

When upstream families change:

1. Recheck the upstream README/manifest and exact IDs.
2. Update the global collection only during an approved maintenance task.
3. Keep this project's allow-list unchanged until the new IDs are reviewed.
4. Re-run affected discovery, routing and build checks.
5. Do not remove vendor files, project artifacts or the pre-existing `taste-skill` junction
   without explicit approval.
