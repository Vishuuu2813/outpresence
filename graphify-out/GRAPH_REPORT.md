# Graph Report - OutPresence  (2026-11-25)

## Corpus Check
- 190 files · ~123,770 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 3, (none) 2, .css 2)

## Summary
- 1049 nodes · 2727 edges · 59 communities (48 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f140381c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- plans/route.js
- profileService.js
- AdminUI.jsx
- package.json
- bulkQrController.js
- QrRegistryPage
- qrService.js
- StudioPage.jsx
- StudioPage.jsx
- [formatId]/route.js
- analyticsService.js
- PublicProfilePage.jsx
- OnboardingPage
- Contributing
- app/page.js
- api.js
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- adminController.js
- SettingsPage.jsx
- QRService
- cardCompositor.js
- Architecture
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- scripts
- CreateBusinessModal.jsx
- lucide-react
- profiles/business/[businessId]/route.js
- bug_report.md
- assign-by-code/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- rename/route.js
- PULL_REQUEST_TEMPLATE.md
- overview/route.js
- START HERE
- password/route.js
- compilerOptions
- 7. Roadmap
- subscription/[businessId]/route.js
- opencode.json
- bulk-download/route.js
- register/page.js
- profileController.js
- build.mjs
- UploadedAsset.js
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 44 edges
4. `react` - 41 edges
5. `AccountsPage()` - 37 edges
6. `success()` - 36 edges
7. `next` - 36 edges
8. `useAuth()` - 35 edges
9. `QrRegistryPage()` - 34 edges
10. `StudioPage()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `6. Public surface (the customer-facing path)` --references--> `generateMetadata()`  [INFERRED]
  docs/ARCHITECTURE.md → src/app/p/[slug]/page.js
- `5. Rules the agent must never break` --references--> `requireTenant()`  [INFERRED]
  docs/BOOTSTRAP_PROMPT.md → src/lib/auth.js
- `4. Data model` --references--> `requireTenant()`  [INFERRED]
  plan.md → src/lib/auth.js
- `5. Ground rules` --references--> `requireTenant()`  [INFERRED]
  START.md → src/lib/auth.js
- `9. Adding a feature` --references--> `handler()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/http.js

## Import Cycles
- None detected.

## Communities (59 total, 11 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.05
Nodes (105): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+97 more)

### Community 1 - "plans/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getPlans()

### Community 2 - "profileService.js"
Cohesion: 0.06
Nodes (57): ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), dynamic, GET, metadata (+49 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (33): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+25 more)

### Community 4 - "package.json"
Cohesion: 0.15
Nodes (15): bcryptjs@^2.4.3, openai@^4.82.0, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name (+7 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.07
Nodes (25): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+17 more)

### Community 6 - "QrRegistryPage"
Cohesion: 0.13
Nodes (20): AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), Modal(), Select(), StatusPill() (+12 more)

### Community 7 - "qrService.js"
Cohesion: 0.16
Nodes (10): qrcode@^1.5.4, sharp@^0.35.5, qrcode, sharp, ICONS_DIR, PUB_DIR, FALLBACK_ICON_PATH, getCompactLogoDataUri() (+2 more)

### Community 8 - "StudioPage.jsx"
Cohesion: 0.19
Nodes (11): DashboardProfilePage(), ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS, QUICK_STYLES, handleRemoveBackground(), ImageUpload(), downscaleImageIfNeeded() (+3 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (27): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi(), handlePrintDirect() (+19 more)

### Community 10 - "[formatId]/route.js"
Cohesion: 0.15
Nodes (8): dynamic, GET, dynamic, GET, getPrintLayout(), getPrintTemplates(), PRINT_SPECIFICATIONS, PrintService

### Community 11 - "analyticsService.js"
Cohesion: 0.24
Nodes (6): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent()

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.10
Nodes (34): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, normalizePublicAssetUrl(), orderedHours(), PublicProfilePage(), SectionCard() (+26 more)

### Community 13 - "OnboardingPage"
Cohesion: 0.08
Nodes (26): AdminOnboardingRoute(), metadata, DashboardReviewsPage(), buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave() (+18 more)

### Community 14 - "Contributing"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 15 - "app/page.js"
Cohesion: 0.07
Nodes (51): gsap, AuthLayout(), NotFound(), DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata (+43 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.10
Nodes (18): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+10 more)

### Community 19 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, cheerio@^1.2.0, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+10 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "adminController.js"
Cohesion: 0.06
Nodes (52): dynamic, POST, dynamic, GET, PUT, dynamic, POST, dynamic (+44 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "QRService"
Cohesion: 0.44
Nodes (5): bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getQrCode(), QRService

### Community 24 - "cardCompositor.js"
Cohesion: 0.43
Nodes (6): bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer(), resolveLocalPath(), uploadsDir

### Community 25 - "Architecture"
Cohesion: 0.22
Nodes (9): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 6. Public surface (the customer-facing path), 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+1 more)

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
Cohesion: 0.18
Nodes (11): 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 5. API surface (all live), 6. The legacy controller layer (important) (+3 more)

### Community 31 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 32 - "CreateBusinessModal.jsx"
Cohesion: 0.29
Nodes (9): Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword(), SCRAPED_CATEGORIES, STEPS (+1 more)

### Community 33 - "lucide-react"
Cohesion: 0.08
Nodes (34): lucide-react, next, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage() (+26 more)

### Community 35 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "assign-by-code/route.js"
Cohesion: 0.40
Nodes (4): dynamic, POST, assignByCode(), QrCodeAsset

### Community 38 - "OutPresence"
Cohesion: 0.25
Nodes (8): Documentation, Environment variables, OutPresence, Project structure, Quick start, Scripts, What is next, What works today

### Community 40 - "Qoder bootstrap prompts"
Cohesion: 0.29
Nodes (7): 1. Cold start - fresh clone, brand new chat, 2. Resume - "continue exactly where it stopped", 3. Phase prompts, 4. Audit / "is this actually done?", 5. Rules the agent must never break, 6. If the agent looks lost, Qoder bootstrap prompts

### Community 41 - "feature_request.md"
Cohesion: 0.29
Nodes (6): Alternatives considered, Data touched, Definition of done, Problem, Proposed behaviour, Which part of the roadmap

### Community 42 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 44 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 45 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 46 - "password/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "7. Roadmap"
Cohesion: 0.33
Nodes (6): 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 49 - "subscription/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSubscription()

### Community 55 - "profileController.js"
Cohesion: 0.13
Nodes (11): dynamic, POST, dynamic, GET, dynamic, POST, getPublicProfile(), pairAsset() (+3 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.09
Nodes (22): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, GET (+14 more)

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `lucide-react` to `businessService.js`, `profileService.js`, `AdminUI.jsx`, `package.json`, `expressBridge.js`, `QrRegistryPage`, `StudioPage.jsx`, `app/page.js`, `next.config.mjs`, `AccountsPage.jsx`, `dependencies`, `register/page.js`?**
  _High betweenness centrality (0.289) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05244231345519928 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `CreateBusinessModal.jsx`, `profileService.js`, `AdminUI.jsx`, `package.json`, `QrRegistryPage`, `StudioPage.jsx`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.057971014492753624 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `CreateBusinessModal.jsx`, `profileService.js`, `AdminUI.jsx`, `package.json`, `QrRegistryPage`, `StudioPage.jsx`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12846068660022147 - nodes in this community are weakly interconnected._