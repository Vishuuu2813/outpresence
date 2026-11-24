# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 188 files · ~121,984 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 3, (none) 2, .css 2)

## Summary
- 1025 nodes · 2670 edges · 51 communities (44 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9b090891`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- adminController.js
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- qrController.js
- googleProfileScraper.js
- StudioPage.jsx
- adminController.js
- reviewController.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- Contributing
- qrService.js
- api.js
- app/page.js
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- ai-generate-prompt/route.js
- SettingsPage.jsx
- analyticsController.js
- package.json
- billingController.js
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- QRService
- StudioPage.jsx
- lucide-react
- Architecture
- bug_report.md
- scripts
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- START HERE
- compilerOptions
- 7. Roadmap
- opencode.json
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 44 edges
4. `react` - 41 edges
5. `AccountsPage()` - 37 edges
6. `success()` - 36 edges
7. `useAuth()` - 35 edges
8. `next` - 34 edges
9. `QrRegistryPage()` - 34 edges
10. `StudioPage()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `5. Rules the agent must never break` --references--> `requireTenant()`  [INFERRED]
  docs/BOOTSTRAP_PROMPT.md → src/lib/auth.js
- `4. Data model` --references--> `requireTenant()`  [INFERRED]
  plan.md → src/lib/auth.js
- `5. Ground rules` --references--> `requireTenant()`  [INFERRED]
  START.md → src/lib/auth.js
- `7. The Express bridge (important, temporary)` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js
- `8. Endpoint map` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js

## Import Cycles
- None detected.

## Communities (51 total, 7 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.07
Nodes (81): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, dynamic, GET, POST, DELETE (+73 more)

### Community 1 - "adminController.js"
Cohesion: 0.11
Nodes (27): mongoose, generateStandImage(), getAllUsers(), slugify(), uniqueSlug(), AnalyticsEvent, analyticsEventSchema, AuditLog (+19 more)

### Community 2 - "profileService.js"
Cohesion: 0.11
Nodes (30): dynamic, GET, dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), dynamic, GET() (+22 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (33): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+25 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.06
Nodes (33): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+25 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (19): AdminQrRoute(), metadata, Alert(), Field(), Modal(), Select(), StatusPill(), QrRegistryPage() (+11 more)

### Community 7 - "qrController.js"
Cohesion: 0.13
Nodes (12): dynamic, GET, dynamic, GET, dynamic, GET, dynamic, GET (+4 more)

### Community 8 - "googleProfileScraper.js"
Cohesion: 0.26
Nodes (13): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+5 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (30): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi(), handlePrintDirect() (+22 more)

### Community 10 - "adminController.js"
Cohesion: 0.13
Nodes (30): dynamic, GET, PUT, getAiSettings(), updateAiSettings(), getReadyReview(), logger, buildCategorySystemPrompt() (+22 more)

### Community 11 - "reviewController.js"
Cohesion: 0.12
Nodes (14): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+6 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.11
Nodes (27): AdminOnboardingRoute(), metadata, CopyButton(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword() (+19 more)

### Community 14 - "Contributing"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 15 - "qrService.js"
Cohesion: 0.16
Nodes (13): qrcode@^1.5.4, sharp@^0.35.5, qrcode, sharp, ICONS_DIR, PUB_DIR, bakeStandArtwork(), detectCardRegions() (+5 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "app/page.js"
Cohesion: 0.05
Nodes (60): gsap, next, AuthLayout(), metadata, DashboardLayout(), NotFound(), DEMO_BRANDS, FAQS (+52 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, gsap@^3.15.1, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6 (+10 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.13
Nodes (11): AdminSettingsRoute(), metadata, AdminLayout(), TITLES, Spinner(), ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META (+3 more)

### Community 23 - "analyticsController.js"
Cohesion: 0.15
Nodes (11): dynamic, GET, dynamic, POST, dynamic, GET, getBusinessDashboard(), recordPublicEvent() (+3 more)

### Community 24 - "package.json"
Cohesion: 0.15
Nodes (15): html2canvas@^1.4.1, jsonwebtoken@^9.0.2, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name (+7 more)

### Community 25 - "billingController.js"
Cohesion: 0.10
Nodes (18): ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), dynamic, GET, dynamic (+10 more)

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

### Community 31 - "QRService"
Cohesion: 0.35
Nodes (7): bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getQrCode(), getCompactLogoDataUri(), getRawLogoBuffer(), QRService

### Community 32 - "StudioPage.jsx"
Cohesion: 0.22
Nodes (9): inputClass, ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS, QUICK_STYLES, BulkPrintSheetModal(), ImageUpload(), downscaleImageIfNeeded() (+1 more)

### Community 33 - "lucide-react"
Cohesion: 0.11
Nodes (24): lucide-react, react, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage(), DashboardProfilePage() (+16 more)

### Community 35 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 38 - "OutPresence"
Cohesion: 0.25
Nodes (8): Documentation, Environment variables, OutPresence, Project structure, Quick start, Scripts, What is next, What works today

### Community 40 - "Qoder bootstrap prompts"
Cohesion: 0.29
Nodes (7): 1. Cold start - fresh clone, brand new chat, 2. Resume - "continue exactly where it stopped", 3. Phase prompts, 4. Audit / "is this actually done?", 5. Rules the agent must never break, 6. If the agent looks lost, Qoder bootstrap prompts

### Community 41 - "feature_request.md"
Cohesion: 0.29
Nodes (6): Alternatives considered, Data touched, Definition of done, Problem, Proposed behaviour, Which part of the roadmap

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 45 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "7. Roadmap"
Cohesion: 0.22
Nodes (9): 6. Public surface (the customer-facing path), 5. API surface (all live), 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap (+1 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.06
Nodes (34): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+26 more)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `app/page.js` to `StudioPage.jsx`, `lucide-react`, `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `expressBridge.js`, `Button`, `businessService.js`, `OnboardingPage.jsx`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0713877784123358 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `StudioPage.jsx`, `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `adminController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10676532769556026 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `StudioPage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11411411411411411 - nodes in this community are weakly interconnected._