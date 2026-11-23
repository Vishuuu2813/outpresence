# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 185 files · ~118,545 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .ico 1)

## Summary
- 1014 nodes · 2641 edges · 55 communities (46 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb8c229a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- PublicProfilePage.jsx
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- qrController.js
- billingController.js
- StudioPage.jsx
- aiProviderService.js
- profileController.js
- cardCompositor.js
- OnboardingPage.jsx
- googleProfileScraper.js
- 7. Roadmap
- generate-stand-image/route.js
- app/page.js
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- Architecture
- SettingsPage.jsx
- reviewKeywordsDatabase.js
- Contributing
- seed.mjs
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- bake-stand-artwork/route.js
- assign-by-code/route.js
- Button
- ai-generate-prompt/route.js
- bug_report.md
- audit-logs/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- adminController.js
- bulk-delete/route.js
- bulk-group/route.js
- compilerOptions
- scrape-google-profile/route.js
- opencode.json
- register/page.js
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 43 edges
4. `react` - 41 edges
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

## Communities (55 total, 9 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.06
Nodes (101): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+93 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 2 - "profileService.js"
Cohesion: 0.09
Nodes (35): 6. Public surface (the customer-facing path), 5. API surface (all live), dynamic, GET, dynamic, generateMetadata(), loadProfile, localBusinessJsonLd() (+27 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (35): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+27 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (22): dynamic, POST, dynamic, POST, dynamic, PUT, DELETE, dynamic (+14 more)

### Community 6 - "Button"
Cohesion: 0.09
Nodes (28): AdminQrRoute(), metadata, Alert(), Field(), formatDateTime(), inputClass, Modal(), Select() (+20 more)

### Community 7 - "qrController.js"
Cohesion: 0.16
Nodes (13): dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getPrintLayout() (+5 more)

### Community 8 - "billingController.js"
Cohesion: 0.16
Nodes (11): dynamic, GET, dynamic, POST, dynamic, GET, changePlan(), getPlans() (+3 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (30): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi(), handlePrintDirect() (+22 more)

### Community 10 - "aiProviderService.js"
Cohesion: 0.06
Nodes (45): dynamic, GET, dynamic, POST, dynamic, GET, dynamic, POST (+37 more)

### Community 11 - "profileController.js"
Cohesion: 0.15
Nodes (14): 7.1 Phase 1 - public surface (shipped), dynamic, GET, PUT, dynamic, POST, dynamic, GET (+6 more)

### Community 12 - "cardCompositor.js"
Cohesion: 0.23
Nodes (7): ICONS_DIR, PUB_DIR, bakeStandArtwork(), detectCardRegions(), loadImageBuffer(), resolveLocalPath(), uploadsDir

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.14
Nodes (18): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape() (+10 more)

### Community 14 - "googleProfileScraper.js"
Cohesion: 0.47
Nodes (8): CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain(), scrapeGoogleProfile()

### Community 15 - "7. Roadmap"
Cohesion: 0.40
Nodes (5): 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 16 - "generate-stand-image/route.js"
Cohesion: 0.29
Nodes (5): dynamic, POST, generateStandImage(), SystemSetting, systemSettingSchema

### Community 17 - "app/page.js"
Cohesion: 0.06
Nodes (57): gsap@^3.15.1, gsap, AuthLayout(), DashboardLayout(), LoginPage(), NotFound(), DEMO_AVATARS, DEMO_BRANDS (+49 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.10
Nodes (16): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+8 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+34 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "reviewKeywordsDatabase.js"
Cohesion: 0.47
Nodes (5): regenerateKeywords(), CATEGORY_REVIEW_KEYWORDS, formatKeyword(), generateProfileKeywords(), getKeywordsForCategory()

### Community 24 - "Contributing"
Cohesion: 0.40
Nodes (5): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break

### Community 25 - "seed.mjs"
Cohesion: 0.14
Nodes (14): Workflow, ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), 1. What already works, 2. What is NOT built yet (this is the work) (+6 more)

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
Cohesion: 0.50
Nodes (3): dynamic, POST, bakeStandArtworkHandler()

### Community 32 - "assign-by-code/route.js"
Cohesion: 0.40
Nodes (4): dynamic, POST, assignByCode(), QrCodeAsset

### Community 33 - "Button"
Cohesion: 0.07
Nodes (41): lucide-react, next, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage() (+33 more)

### Community 35 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "audit-logs/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getAuditLogs()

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

### Community 44 - "adminController.js"
Cohesion: 0.16
Nodes (14): dynamic, GET, PUT, dynamic, GET, getAiSettings(), getAllUsers(), getSystemOverview() (+6 more)

### Community 45 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 46 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 66 - "expressBridge.js"
Cohesion: 0.15
Nodes (15): dynamic, POST, dynamic, PUT, dynamic, GET, dynamic, GET (+7 more)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `businessService.js`, `profileService.js`, `AdminUI.jsx`, `expressBridge.js`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `next.config.mjs`, `register/page.js`?**
  _High betweenness centrality (0.293) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05639097744360902 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08880666049953746 - nodes in this community are weakly interconnected._