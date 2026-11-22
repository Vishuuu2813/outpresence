# Graph Report - OutPresence  (2026-11-22)

## Corpus Check
- 180 files · ~110,421 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 967 nodes · 2525 edges · 62 communities (52 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2cf7563`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- analyticsController.js
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- QRService
- aiProviderService.js
- StudioPage.jsx
- aiProviderService.js
- profiles/business/[businessId]/route.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- adminService.js
- ai-generate-prompt/route.js
- api.js
- AdminSidebar.jsx
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- 7. Roadmap
- SettingsPage.jsx
- Contributing
- googleProfileScraper.js
- billingController.js
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- package.json
- analyticsService.js
- Button
- businessService.js
- bug_report.md
- seed.mjs
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- cardCompositor.js
- START HERE
- reviewController.js
- compilerOptions
- scripts
- bulk-delete/route.js
- opencode.json
- rename/route.js
- sync-businesses/route.js
- generate-brand-icons.mjs
- overview/route.js
- password/route.js
- register/page.js
- bcryptjs
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 38 edges
4. `react` - 38 edges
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

## Communities (62 total, 10 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.07
Nodes (83): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, dynamic, GET, POST, DELETE (+75 more)

### Community 1 - "analyticsController.js"
Cohesion: 0.24
Nodes (6): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent()

### Community 2 - "profileService.js"
Cohesion: 0.07
Nodes (43): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 6. Public surface (the customer-facing path), 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+35 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (32): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+24 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+15 more)

### Community 6 - "Button"
Cohesion: 0.12
Nodes (21): AdminQrRoute(), metadata, Alert(), Field(), formatDateTime(), Modal(), Select(), Spinner() (+13 more)

### Community 7 - "QRService"
Cohesion: 0.18
Nodes (11): dynamic, POST, dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById() (+3 more)

### Community 8 - "aiProviderService.js"
Cohesion: 0.19
Nodes (14): dynamic, GET, PUT, generateStandImage(), getAiSettings(), getAllUsers(), updateAiSettings(), SystemSetting (+6 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.07
Nodes (34): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi() (+26 more)

### Community 10 - "aiProviderService.js"
Cohesion: 0.21
Nodes (20): getReadyReview(), logger, buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, generateAiReviewWithFallback(), runGenerationAttempt() (+12 more)

### Community 11 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (25): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+17 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.18
Nodes (14): AdminOnboardingRoute(), metadata, generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape(), ROUTING_MODES (+6 more)

### Community 14 - "adminService.js"
Cohesion: 0.14
Nodes (16): mongoose, getPublicProfile(), pairAsset(), renderSocialPreviewOrRedirect(), getPrintLayout(), getPrintTemplates(), AuditLog, auditLogSchema (+8 more)

### Community 15 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "AdminSidebar.jsx"
Cohesion: 0.12
Nodes (21): AdminLayout(), TITLES, AuthLayout(), DashboardLayout(), NotFound(), FAQS, homeJsonLd(), LandingPage() (+13 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.08
Nodes (25): AdminAccountsRoute(), metadata, CopyButton(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword() (+17 more)

### Community 19 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, cheerio@^1.2.0, html2canvas@^1.4.1, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6, openai@^4.82.0 (+9 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "7. Roadmap"
Cohesion: 0.33
Nodes (6): 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "Contributing"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 24 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (14): regenerateKeywords(), scrapeGoogleProfileHandler(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage() (+6 more)

### Community 25 - "billingController.js"
Cohesion: 0.19
Nodes (9): dynamic, GET, dynamic, POST, dynamic, GET, changePlan(), getPlans() (+1 more)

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

### Community 31 - "package.json"
Cohesion: 0.18
Nodes (13): jsonwebtoken@^9.0.2, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private (+5 more)

### Community 32 - "analyticsService.js"
Cohesion: 0.50
Nodes (3): AnalyticsEvent, analyticsEventSchema, _dedupCache

### Community 33 - "Button"
Cohesion: 0.09
Nodes (29): lucide-react, next, react, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage() (+21 more)

### Community 35 - "businessService.js"
Cohesion: 0.21
Nodes (10): slugify(), uniqueSlug(), ReviewDraft, reviewDraftSchema, Subscription, subscriptionSchema, DEFAULT_HOURS, DEFAULT_REVIEW_SETTINGS (+2 more)

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "seed.mjs"
Cohesion: 0.23
Nodes (9): ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), Plan, planSchema, User (+1 more)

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

### Community 44 - "cardCompositor.js"
Cohesion: 0.31
Nodes (8): qrcode@^1.5.4, qrcode, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer(), resolveLocalPath(), uploadsDir

### Community 45 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 46 - "reviewController.js"
Cohesion: 0.17
Nodes (11): dynamic, GET, dynamic, POST, dynamic, POST, generateDraft(), getBusinessReviewDrafts() (+3 more)

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 49 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 51 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 54 - "sync-businesses/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, syncExistingBusinesses()

### Community 55 - "generate-brand-icons.mjs"
Cohesion: 0.25
Nodes (4): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR

### Community 56 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 57 - "password/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 66 - "expressBridge.js"
Cohesion: 0.08
Nodes (26): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+18 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `businessService.js`, `profileService.js`, `AdminUI.jsx`, `expressBridge.js`, `Button`, `OnboardingPage.jsx`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `dependencies`, `next.config.mjs`, `register/page.js`, `package.json`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06941391941391942 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `dependencies`, `SettingsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07003367003367003 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `analyticsController.js`, `profileService.js`, `bulkQrController.js`, `QRService`, `aiProviderService.js`, `profiles/business/[businessId]/route.js`, `reviewController.js`, `ai-generate-prompt/route.js`, `bulk-delete/route.js`, `rename/route.js`, `sync-businesses/route.js`, `billingController.js`, `overview/route.js`, `password/route.js`, `OutPresence - Master Plan`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13124274099883856 - nodes in this community are weakly interconnected._