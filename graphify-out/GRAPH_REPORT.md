# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 186 files · ~119,509 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .ico 1)

## Summary
- 1016 nodes · 2647 edges · 57 communities (47 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `38dad4f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- PublicProfilePage.jsx
- profileService.js
- AdminUI.jsx
- StudioPage.jsx
- bulkQrController.js
- Button
- qrController.js
- billingController.js
- StudioPage.jsx
- adminController.js
- profileController.js
- cardCompositor.js
- OnboardingPage.jsx
- reviewController.js
- 7. Roadmap
- analyticsService.js
- app/page.js
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- Architecture
- SettingsPage.jsx
- api.js
- app/layout.js
- QRService
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- overview/route.js
- delete/route.js
- Button
- DashboardReviewsPage
- bug_report.md
- reviews/business/[businessId]/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- ai-generate-prompt/route.js
- PULL_REQUEST_TEMPLATE.md
- audit-logs/route.js
- bulk-delete/route.js
- sync-businesses/route.js
- compilerOptions
- scrape-google-profile/route.js
- opened-google/route.js
- opencode.json
- generate-draft/route.js
- register/page.js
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

## Communities (57 total, 10 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.06
Nodes (99): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+91 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.11
Nodes (28): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+20 more)

### Community 2 - "profileService.js"
Cohesion: 0.09
Nodes (35): 6. Public surface (the customer-facing path), 5. API surface (all live), dynamic, GET, dynamic, generateMetadata(), loadProfile, localBusinessJsonLd() (+27 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (33): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+25 more)

### Community 4 - "StudioPage.jsx"
Cohesion: 0.19
Nodes (10): inputClass, ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS, QUICK_STYLES, BACKDROPS, drawPerspectiveCard(), drawPlinth() (+2 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, PUT (+15 more)

### Community 6 - "Button"
Cohesion: 0.10
Nodes (29): AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), formatDateTime(), Modal(), Select() (+21 more)

### Community 7 - "qrController.js"
Cohesion: 0.16
Nodes (10): dynamic, GET, dynamic, GET, getPrintLayout(), getPrintTemplates(), Profile, profileSchema (+2 more)

### Community 8 - "billingController.js"
Cohesion: 0.06
Nodes (30): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+22 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (29): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi() (+21 more)

### Community 10 - "adminController.js"
Cohesion: 0.14
Nodes (19): dynamic, GET, PUT, dynamic, POST, generateStandImage(), getAiSettings(), getAllUsers() (+11 more)

### Community 11 - "profileController.js"
Cohesion: 0.15
Nodes (14): 7.1 Phase 1 - public surface (shipped), dynamic, GET, PUT, dynamic, POST, dynamic, GET (+6 more)

### Community 12 - "cardCompositor.js"
Cohesion: 0.16
Nodes (10): ICONS_DIR, PUB_DIR, dynamic, POST, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.11
Nodes (25): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), regenerateKeywords() (+17 more)

### Community 14 - "reviewController.js"
Cohesion: 0.18
Nodes (22): dynamic, POST, generateDraft(), getReadyReview(), ReviewDraft, reviewDraftSchema, buildCategorySystemPrompt(), callGeminiGenerateContent() (+14 more)

### Community 15 - "7. Roadmap"
Cohesion: 0.40
Nodes (5): 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 16 - "analyticsService.js"
Cohesion: 0.17
Nodes (9): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent(), logger, AnalyticsService (+1 more)

### Community 17 - "app/page.js"
Cohesion: 0.06
Nodes (53): gsap, AuthLayout(), NotFound(), DEMO_AVATARS, DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage() (+45 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.10
Nodes (18): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+10 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (43): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0 (+35 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 24 - "app/layout.js"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 25 - "QRService"
Cohesion: 0.50
Nodes (5): bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getQrCode(), QRService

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

### Community 31 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 32 - "delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, deleteGroup()

### Community 33 - "Button"
Cohesion: 0.09
Nodes (30): lucide-react, next, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage() (+22 more)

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

### Community 42 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 44 - "audit-logs/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getAuditLogs()

### Community 45 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 46 - "sync-businesses/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, syncExistingBusinesses()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 49 - "opened-google/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markOpenedGoogle()

### Community 66 - "expressBridge.js"
Cohesion: 0.12
Nodes (18): dynamic, POST, dynamic, PUT, dynamic, GET, dynamic, GET (+10 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `businessService.js`, `profileService.js`, `AdminUI.jsx`, `StudioPage.jsx`, `expressBridge.js`, `Button`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `next.config.mjs`, `register/page.js`?**
  _High betweenness centrality (0.274) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05819916517590936 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `StudioPage.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `app/layout.js`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11092436974789915 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `profileService.js`, `bulkQrController.js`, `qrController.js`, `billingController.js`, `adminController.js`, `profileController.js`, `cardCompositor.js`, `reviewController.js`, `analyticsService.js`, `Architecture`, `OutPresence - Master Plan`, `overview/route.js`, `delete/route.js`, `reviews/business/[businessId]/route.js`, `ai-generate-prompt/route.js`, `audit-logs/route.js`, `bulk-delete/route.js`, `sync-businesses/route.js`, `scrape-google-profile/route.js`, `opened-google/route.js`, `generate-draft/route.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09082125603864734 - nodes in this community are weakly interconnected._