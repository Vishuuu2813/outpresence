# Graph Report - OutPresence  (2026-11-22)

## Corpus Check
- 177 files · ~107,510 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 948 nodes · 2477 edges · 54 communities (48 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `391a1732`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- react
- env.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- billingController.js
- adminController.js
- StudioPage.jsx
- CreateBusinessModal.jsx
- profileController.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- qrController.js
- expressBridge.js
- api.js
- next
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- googleProfileScraper.js
- SettingsPage.jsx
- profileService.js
- print-templates/route.js
- useAuth
- Domain Docs
- Issue tracker: Local Markdown
- analyticsController.js
- Local setup
- OutPresence - Master Plan
- [slug]/page.js
- dashboard/page.js
- dashboard/qr/page.js
- rename/route.js
- Architecture
- bug_report.md
- 7. Roadmap
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- login/page.js
- overview/route.js
- scrape-google-profile/route.js
- compilerOptions
- assign-by-code/route.js
- Button.jsx
- opencode.json
- bulk-group/route.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `AccountsPage()` - 37 edges
4. `react` - 37 edges
5. `success()` - 36 edges
6. `useAuth()` - 35 edges
7. `lucide-react` - 35 edges
8. `QrRegistryPage()` - 34 edges
9. `requireUser()` - 30 edges
10. `badRequest()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `Guardrails` --references--> `updateBusiness()`  [INFERRED]
  AGENTS.md → src/services/businessService.js
- `7. The Express bridge (important, temporary)` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js
- `8. Endpoint map` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js
- `9. Adding a feature` --references--> `handler()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/http.js
- `4. Data model` --references--> `requireTenant()`  [INFERRED]
  plan.md → src/lib/auth.js

## Import Cycles
- None detected.

## Communities (54 total, 6 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.06
Nodes (97): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+89 more)

### Community 1 - "react"
Cohesion: 0.18
Nodes (11): lucide-react, react, DashboardBillingPage(), DashboardBusinessesPage(), DashboardProfilePage(), TONE_OPTIONS, Badge(), TONES (+3 more)

### Community 2 - "env.js"
Cohesion: 0.22
Nodes (9): dynamic, GET, dynamic, sitemap(), ENV, isProduction, connectDB(), isDbConnected() (+1 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.16
Nodes (30): AdminAuditRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn(), EmptyState(), formatDate() (+22 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (9): metadata, RootLayout(), viewport, AuthContext, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot() (+1 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (22): dynamic, POST, dynamic, POST, dynamic, POST, DELETE, dynamic (+14 more)

### Community 6 - "Button"
Cohesion: 0.14
Nodes (19): AdminQrRoute(), metadata, Alert(), Field(), Modal(), Select(), QrRegistryPage(), STATUS_OPTIONS (+11 more)

### Community 7 - "billingController.js"
Cohesion: 0.06
Nodes (30): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+22 more)

### Community 8 - "adminController.js"
Cohesion: 0.05
Nodes (54): ICONS_DIR, PUB_DIR, dynamic, GET, PUT, dynamic, GET, dynamic (+46 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (34): AdminStudioRoute(), metadata, ACCENT_SWATCHES, matchPatternGroup(), PATTERN_GROUPS, PRESETS, QUICK_STYLES, StudioPage() (+26 more)

### Community 10 - "CreateBusinessModal.jsx"
Cohesion: 0.15
Nodes (14): AdminBusinessesRoute(), metadata, CopyButton(), Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM (+6 more)

### Community 11 - "profileController.js"
Cohesion: 0.13
Nodes (15): dynamic, GET, PUT, dynamic, POST, dynamic, GET, getProfileByBusinessId() (+7 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (25): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+17 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.16
Nodes (16): AdminOnboardingRoute(), metadata, generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape(), ROUTING_MODES (+8 more)

### Community 14 - "qrController.js"
Cohesion: 0.14
Nodes (14): dynamic, GET, dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById() (+6 more)

### Community 15 - "expressBridge.js"
Cohesion: 0.09
Nodes (24): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, PUT (+16 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "next"
Cohesion: 0.18
Nodes (8): next, AuthLayout(), metadata, NotFound(), features, LandingPage(), steps, BrandLogo()

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+34 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (14): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+6 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "profileService.js"
Cohesion: 0.26
Nodes (14): dynamic, GET(), redirectTo(), buildRedirectTarget(), escapeRegex(), findActiveBusiness(), findBusinessByPrefix(), findBusinessExact() (+6 more)

### Community 24 - "print-templates/route.js"
Cohesion: 0.40
Nodes (3): dynamic, GET, getPrintTemplates()

### Community 25 - "useAuth"
Cohesion: 0.27
Nodes (10): AdminLayout(), TITLES, DashboardLayout(), AdminSidebar(), initials(), isActive(), NAV_GROUPS, useAuth() (+2 more)

### Community 26 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 27 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 28 - "analyticsController.js"
Cohesion: 0.21
Nodes (8): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent(), markOpenedGoogle(), AnalyticsService

### Community 29 - "Local setup"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. Clone and install, 3. Environment variables, 4. Seed the database, 5. Run it, 6. Project scripts, 7. Runtime folders, 8. Troubleshooting (+2 more)

### Community 30 - "OutPresence - Master Plan"
Cohesion: 0.20
Nodes (10): 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 6. The legacy controller layer (important), 8. Decisions already made (+2 more)

### Community 31 - "[slug]/page.js"
Cohesion: 0.31
Nodes (9): dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), AssetActivationForm(), CARD_TYPE_LABELS, UnassignedAssetPage(), ensureProfile() (+1 more)

### Community 32 - "dashboard/page.js"
Cohesion: 0.29
Nodes (5): ACTION_LABELS, DashboardAnalyticsPage(), DashboardOverviewPage(), StatCard(), TONES

### Community 33 - "dashboard/qr/page.js"
Cohesion: 0.24
Nodes (3): DashboardQrPage(), MODES, NfcWebWriterCard()

### Community 34 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 35 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "7. Roadmap"
Cohesion: 0.22
Nodes (9): 6. Public surface (the customer-facing path), 5. API surface (all live), 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap (+1 more)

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

### Community 45 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 46 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "assign-by-code/route.js"
Cohesion: 0.40
Nodes (4): dynamic, POST, assignByCode(), QrCodeAsset

### Community 49 - "Button.jsx"
Cohesion: 0.40
Nodes (3): A4_LAYOUTS, SIZES, VARIANTS

### Community 51 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `dashboard/page.js`, `react`, `dashboard/qr/page.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `businessService.js`, `Button`, `StudioPage.jsx`, `login/page.js`, `OnboardingPage.jsx`, `expressBridge.js`, `AccountsPage.jsx`, `package.json`, `profileService.js`, `useAuth`, `[slug]/page.js`?**
  _High betweenness centrality (0.301) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06011748531433571 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dashboard/page.js`, `dashboard/qr/page.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `CreateBusinessModal.jsx`, `login/page.js`, `OnboardingPage.jsx`, `PublicProfilePage.jsx`, `Button.jsx`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `useAuth`, `[slug]/page.js`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `bulkQrController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08866995073891626 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `rename/route.js`, `Architecture`, `env.js`, `7. Roadmap`, `bulkQrController.js`, `billingController.js`, `adminController.js`, `profileController.js`, `overview/route.js`, `scrape-google-profile/route.js`, `qrController.js`, `assign-by-code/route.js`, `bulk-group/route.js`, `print-templates/route.js`, `analyticsController.js`, `OutPresence - Master Plan`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.13663663663663664 - nodes in this community are weakly interconnected._