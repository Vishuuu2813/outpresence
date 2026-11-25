# Graph Report - OutPresence  (2026-11-25)

## Corpus Check
- 190 files · ~123,327 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 3, (none) 2, .css 2)

## Summary
- 1047 nodes · 2711 edges · 60 communities (50 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `498539cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- plans/route.js
- profileService.js
- AdminUI.jsx
- googleProfileScraper.js
- bulkQrController.js
- QrRegistryPage
- AuthProvider.jsx
- lucide-react
- StudioPage
- qrController.js
- businessService.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- Contributing
- app/page.js
- api.js
- next
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- adminController.js
- SettingsPage.jsx
- StandPatterns.jsx
- bake-stand-artwork/route.js
- Architecture
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- Mockup3DPreviewModal.jsx
- CreateBusinessModal.jsx
- useAuth
- Sidebar.jsx
- bug_report.md
- bulk-delete/route.js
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
- scrape-google-profile/route.js
- opencode.json
- bulk-download/route.js
- reviews/business/[businessId]/route.js
- opened-google/route.js
- build.mjs
- NfcWebWriterCard
- Button.jsx
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 46 edges
3. `lucide-react` - 43 edges
4. `react` - 41 edges
5. `AccountsPage()` - 37 edges
6. `next` - 37 edges
7. `success()` - 36 edges
8. `QrRegistryPage()` - 34 edges
9. `useAuth()` - 33 edges
10. `StudioPage()` - 31 edges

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

## Communities (60 total, 10 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.07
Nodes (86): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, dynamic, GET, POST, DELETE (+78 more)

### Community 1 - "plans/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getPlans()

### Community 2 - "profileService.js"
Cohesion: 0.08
Nodes (43): dynamic, GET, dynamic, generateMetadata(), loadProfile, localBusinessJsonLd(), PublicProfileRoute(), toPublicImageUrl() (+35 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (32): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+24 more)

### Community 4 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (14): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+6 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.07
Nodes (26): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+18 more)

### Community 6 - "QrRegistryPage"
Cohesion: 0.13
Nodes (21): AdminQrRoute(), metadata, Alert(), Field(), formatDateTime(), Modal(), Select(), StatusPill() (+13 more)

### Community 7 - "AuthProvider.jsx"
Cohesion: 0.22
Nodes (10): metadata, RootLayout(), siteOrigin, viewport, AuthContext, AuthProvider(), readActiveBizId(), readSnapshot() (+2 more)

### Community 8 - "lucide-react"
Cohesion: 0.14
Nodes (16): lucide-react, qrcode, react, DashboardProfilePage(), formatExpiryInfo(), ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS (+8 more)

### Community 9 - "StudioPage"
Cohesion: 0.13
Nodes (13): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi(), handlePrintDirect() (+5 more)

### Community 10 - "qrController.js"
Cohesion: 0.11
Nodes (17): dynamic, GET, dynamic, GET, dynamic, GET, dynamic, GET (+9 more)

### Community 11 - "businessService.js"
Cohesion: 0.06
Nodes (41): mongoose, ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), dynamic, GET (+33 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.10
Nodes (33): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, normalizePublicAssetUrl(), orderedHours(), PublicProfilePage(), SectionCard() (+25 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.16
Nodes (17): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape() (+9 more)

### Community 14 - "Contributing"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 15 - "app/page.js"
Cohesion: 0.08
Nodes (46): gsap, DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata, ArrowButton(), BentoReveal() (+38 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "next"
Cohesion: 0.11
Nodes (14): next, AdminLayout(), TITLES, AuthLayout(), metadata, LoginPage(), NotFound(), AdminSidebar() (+6 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (40): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0 (+32 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "adminController.js"
Cohesion: 0.07
Nodes (50): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR, dynamic, GET, PUT, generateStandImage() (+42 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "StandPatterns.jsx"
Cohesion: 0.36
Nodes (11): GoogleGLogo(), InstagramIcon(), MapPinIcon(), NfcWaveIcon(), PatternLogo(), PhoneCallIcon(), ScannableQr(), StandFooterDock() (+3 more)

### Community 24 - "bake-stand-artwork/route.js"
Cohesion: 0.21
Nodes (6): dynamic, POST, dynamic, POST, bakeStandArtworkHandler(), markCopied()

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

### Community 31 - "Mockup3DPreviewModal.jsx"
Cohesion: 0.38
Nodes (5): BACKDROPS, drawPerspectiveCard(), drawPlinth(), Mockup3DPreviewModal(), SCENES

### Community 32 - "CreateBusinessModal.jsx"
Cohesion: 0.27
Nodes (10): CopyButton(), Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword(), SCRAPED_CATEGORIES (+2 more)

### Community 33 - "useAuth"
Cohesion: 0.12
Nodes (12): ACTION_LABELS, DashboardAnalyticsPage(), DashboardBusinessesPage(), DashboardOverviewPage(), DashboardQrPage(), DashboardReviewsPage(), TONE_OPTIONS, useAuth() (+4 more)

### Community 35 - "Sidebar.jsx"
Cohesion: 0.53
Nodes (4): DashboardLayout(), getExpiryMeta(), NAV, Sidebar()

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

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

### Community 49 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 54 - "reviews/business/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getBusinessReviewDrafts()

### Community 55 - "opened-google/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markOpenedGoogle()

### Community 66 - "expressBridge.js"
Cohesion: 0.07
Nodes (29): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, POST (+21 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `businessService.js`, `useAuth`, `profileService.js`, `Sidebar.jsx`, `AdminUI.jsx`, `expressBridge.js`, `QrRegistryPage`, `AuthProvider.jsx`, `lucide-react`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.263) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06788931788931789 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `CreateBusinessModal.jsx`, `useAuth`, `profileService.js`, `AdminUI.jsx`, `Sidebar.jsx`, `QrRegistryPage`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `next`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `Button.jsx`, `Mockup3DPreviewModal.jsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08490566037735849 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `CreateBusinessModal.jsx`, `useAuth`, `profileService.js`, `Sidebar.jsx`, `AdminUI.jsx`, `QrRegistryPage`, `AuthProvider.jsx`, `StudioPage`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `next`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `StandPatterns.jsx`, `Mockup3DPreviewModal.jsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13124274099883856 - nodes in this community are weakly interconnected._