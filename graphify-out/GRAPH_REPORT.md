# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 186 files · ~119,613 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .ico 1)

## Summary
- 1017 nodes · 2648 edges · 55 communities (44 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9d788601`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- PublicProfilePage.jsx
- profileService.js
- AdminUI.jsx
- Button
- bulkQrController.js
- Button
- qrController.js
- billingController.js
- StudioPage.jsx
- aiProviderService.js
- profiles/business/[businessId]/route.js
- cardCompositor.js
- OnboardingPage.jsx
- googleProfileScraper.js
- 7. Roadmap
- package.json
- app/page.js
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- Architecture
- SettingsPage.jsx
- CreateBusinessModal.jsx
- generate-brand-icons.mjs
- scripts
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- bake-stand-artwork/route.js
- delete/route.js
- Button
- rename/route.js
- bug_report.md
- reviews/business/[businessId]/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- copied/route.js
- PULL_REQUEST_TEMPLATE.md
- bulk-download/route.js
- bcryptjs
- cheerio
- compilerOptions
- scrape-google-profile/route.js
- jszip
- opencode.json
- openai@^4.82.0
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 43 edges
4. `react` - 42 edges
5. `AccountsPage()` - 37 edges
6. `success()` - 36 edges
7. `useAuth()` - 35 edges
8. `QrRegistryPage()` - 34 edges
9. `StudioPage()` - 32 edges
10. `requireUser()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `5. Rules the agent must never break` --references--> `requireTenant()`  [INFERRED]
  docs/BOOTSTRAP_PROMPT.md → src/lib/auth.js
- `4. Data model` --references--> `requireTenant()`  [INFERRED]
  plan.md → src/lib/auth.js
- `5. Ground rules` --references--> `requireTenant()`  [INFERRED]
  START.md → src/lib/auth.js
- `9. Adding a feature` --references--> `handler()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/http.js
- `6. The legacy controller layer (important)` --references--> `handler()`  [INFERRED]
  plan.md → src/lib/http.js

## Import Cycles
- None detected.

## Communities (55 total, 11 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.05
Nodes (105): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+97 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 2 - "profileService.js"
Cohesion: 0.10
Nodes (32): dynamic, GET, dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), dynamic, GET() (+24 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (28): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, EmptyState(), formatDate() (+20 more)

### Community 4 - "Button"
Cohesion: 0.13
Nodes (20): lucide-react, react, DashboardBillingPage(), MODES, ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS, QUICK_STYLES (+12 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.08
Nodes (26): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+18 more)

### Community 6 - "Button"
Cohesion: 0.12
Nodes (25): AdminQrRoute(), metadata, Alert(), ALERT_TONES, cn(), CopyButton(), Field(), Modal() (+17 more)

### Community 7 - "qrController.js"
Cohesion: 0.11
Nodes (17): dynamic, GET, dynamic, GET, dynamic, GET, dynamic, GET (+9 more)

### Community 8 - "billingController.js"
Cohesion: 0.06
Nodes (30): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+22 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (29): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi() (+21 more)

### Community 10 - "aiProviderService.js"
Cohesion: 0.07
Nodes (48): dynamic, GET, PUT, dynamic, GET, dynamic, POST, generateStandImage() (+40 more)

### Community 11 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "cardCompositor.js"
Cohesion: 0.31
Nodes (7): qrcode@^1.5.4, qrcode, bakeStandArtwork(), detectCardRegions(), loadImageBuffer(), resolveLocalPath(), uploadsDir

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.12
Nodes (23): AdminOnboardingRoute(), metadata, inputClass, BIZ_FILTER_OPTIONS, EMPTY_FORM, ROLE_OPTIONS, ROLE_STYLES, STATUS_OPTIONS (+15 more)

### Community 14 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (14): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+6 more)

### Community 15 - "7. Roadmap"
Cohesion: 0.22
Nodes (9): 6. Public surface (the customer-facing path), 5. API surface (all live), 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap (+1 more)

### Community 16 - "package.json"
Cohesion: 0.21
Nodes (11): description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private, version (+3 more)

### Community 17 - "app/page.js"
Cohesion: 0.05
Nodes (54): gsap, next, AuthLayout(), metadata, LoginPage(), NotFound(), DEMO_AVATARS, DEMO_BRANDS (+46 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.12
Nodes (8): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), ExpiryBadge(), generateRandomPassword(), initials(), getExpiryMeta()

### Community 19 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6, react@^19.0.0 (+6 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "CreateBusinessModal.jsx"
Cohesion: 0.29
Nodes (9): Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword(), SCRAPED_CATEGORIES, STEPS (+1 more)

### Community 24 - "generate-brand-icons.mjs"
Cohesion: 0.29
Nodes (4): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR

### Community 25 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 26 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 27 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 29 - "Local setup"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. Clone and install, 3. Environment variables, 4. Seed the database, 5. Run it, 6. Project scripts, 7. Runtime folders, 8. Troubleshooting (+2 more)

### Community 30 - "OutPresence - Master Plan"
Cohesion: 0.20
Nodes (10): 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 6. The legacy controller layer (important), 8. Decisions already made (+2 more)

### Community 31 - "bake-stand-artwork/route.js"
Cohesion: 0.21
Nodes (6): dynamic, POST, dynamic, GET, bakeStandArtworkHandler(), getSystemOverview()

### Community 32 - "delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, deleteGroup()

### Community 33 - "Button"
Cohesion: 0.05
Nodes (39): AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBusinessesPage(), DashboardOverviewPage(), DashboardQrPage(), DashboardReviewsPage() (+31 more)

### Community 35 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "reviews/business/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getBusinessReviewDrafts()

### Community 38 - "OutPresence"
Cohesion: 0.25
Nodes (8): Documentation, Environment variables, OutPresence, Project structure, Quick start, Scripts, What is next, What works today

### Community 40 - "Qoder bootstrap prompts"
Cohesion: 0.29
Nodes (7): 1. Cold start - fresh clone, brand new chat, 2. Resume - "continue exactly where it stopped", 3. Phase prompts, 4. Audit / "is this actually done?", 5. Rules the agent must never break, 6. If the agent looks lost, Qoder bootstrap prompts

### Community 41 - "feature_request.md"
Cohesion: 0.29
Nodes (6): Alternatives considered, Data touched, Definition of done, Problem, Proposed behaviour, Which part of the roadmap

### Community 42 - "copied/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markCopied()

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 66 - "expressBridge.js"
Cohesion: 0.08
Nodes (26): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, PUT (+18 more)

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `app/page.js` to `businessService.js`, `Button`, `profileService.js`, `AdminUI.jsx`, `Button`, `expressBridge.js`, `Button`, `OnboardingPage.jsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.274) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05338338025231988 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `Button`, `profileService.js`, `AdminUI.jsx`, `PublicProfilePage.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `package.json`, `app/page.js`, `dependencies`, `SettingsPage.jsx`, `CreateBusinessModal.jsx`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `delete/route.js`, `businessService.js`, `profileService.js`, `rename/route.js`, `bulkQrController.js`, `reviews/business/[businessId]/route.js`, `qrController.js`, `billingController.js`, `aiProviderService.js`, `profiles/business/[businessId]/route.js`, `bulk-download/route.js`, `copied/route.js`, `7. Roadmap`, `scrape-google-profile/route.js`, `Architecture`, `OutPresence - Master Plan`, `bake-stand-artwork/route.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09725158562367865 - nodes in this community are weakly interconnected._