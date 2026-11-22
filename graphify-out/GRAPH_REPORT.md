# Graph Report - OutPresence  (2026-11-22)

## Corpus Check
- 180 files · ~110,697 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 969 nodes · 2529 edges · 55 communities (45 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f8799df1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- analyticsController.js
- env.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- qrController.js
- ai-settings/route.js
- StudioPage.jsx
- reviewController.js
- profileController.js
- PublicProfilePage.jsx
- OnboardingPage
- Architecture
- expressBridge.js
- api.js
- AdminSidebar.jsx
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- 7. Roadmap
- SettingsPage.jsx
- seed.mjs
- profileService.js
- billingController.js
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- [slug]/page.js
- aiProviderService.js
- Button
- analyticsService.js
- bug_report.md
- bulk-delete/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- bulk-group/route.js
- START HERE
- rename/route.js
- compilerOptions
- opencode.json
- generate-brand-icons.mjs
- register/page.js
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

## Communities (55 total, 10 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.06
Nodes (99): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+91 more)

### Community 1 - "analyticsController.js"
Cohesion: 0.23
Nodes (7): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent(), AnalyticsService

### Community 2 - "env.js"
Cohesion: 0.22
Nodes (9): dynamic, GET, dynamic, sitemap(), ENV, isProduction, connectDB(), isDbConnected() (+1 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (32): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+24 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, POST, dynamic, POST, DELETE, dynamic (+15 more)

### Community 6 - "Button"
Cohesion: 0.09
Nodes (36): AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), formatDateTime(), inputClass, Modal() (+28 more)

### Community 7 - "qrController.js"
Cohesion: 0.13
Nodes (15): dynamic, GET, dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById() (+7 more)

### Community 8 - "ai-settings/route.js"
Cohesion: 0.25
Nodes (10): dynamic, GET, PUT, getAiSettings(), updateAiSettings(), getAiConfig(), invalidateAiConfigCache(), maskKey() (+2 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.07
Nodes (34): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi() (+26 more)

### Community 10 - "reviewController.js"
Cohesion: 0.18
Nodes (19): dynamic, POST, dynamic, POST, generateDraft(), getReadyReview(), ReviewDraft, reviewDraftSchema (+11 more)

### Community 11 - "profileController.js"
Cohesion: 0.14
Nodes (14): dynamic, GET, PUT, dynamic, POST, dynamic, GET, getProfileByBusinessId() (+6 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.11
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 13 - "OnboardingPage"
Cohesion: 0.11
Nodes (25): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), regenerateKeywords() (+17 more)

### Community 14 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 15 - "expressBridge.js"
Cohesion: 0.11
Nodes (20): dynamic, POST, dynamic, GET, dynamic, GET, dynamic, POST (+12 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "AdminSidebar.jsx"
Cohesion: 0.14
Nodes (19): AuthLayout(), DashboardLayout(), NotFound(), FAQS, homeJsonLd(), LandingPage(), metadata, PLATFORM_CARDS (+11 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+34 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "7. Roadmap"
Cohesion: 0.29
Nodes (7): 7.1 Phase 1 - public surface (shipped), 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap, renderSocialPreviewOrRedirect()

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "seed.mjs"
Cohesion: 0.20
Nodes (11): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+3 more)

### Community 24 - "profileService.js"
Cohesion: 0.26
Nodes (14): dynamic, GET(), redirectTo(), buildRedirectTarget(), escapeRegex(), findActiveBusiness(), findBusinessByPrefix(), findBusinessExact() (+6 more)

### Community 25 - "billingController.js"
Cohesion: 0.16
Nodes (11): dynamic, GET, dynamic, POST, dynamic, GET, changePlan(), getPlans() (+3 more)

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

### Community 31 - "[slug]/page.js"
Cohesion: 0.23
Nodes (12): 6. Public surface (the customer-facing path), 5. API surface (all live), dynamic, generateMetadata(), loadProfile, localBusinessJsonLd(), PublicProfileRoute(), AssetActivationForm() (+4 more)

### Community 32 - "aiProviderService.js"
Cohesion: 0.24
Nodes (9): SystemSetting, systemSettingSchema, buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, runGenerationAttempt(), generateTextWithConfiguredAi() (+1 more)

### Community 33 - "Button"
Cohesion: 0.09
Nodes (31): lucide-react, next, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage() (+23 more)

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

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 44 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 45 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 46 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 55 - "generate-brand-icons.mjs"
Cohesion: 0.16
Nodes (10): ICONS_DIR, PUB_DIR, dynamic, POST, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.09
Nodes (19): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, GET (+11 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `businessService.js`, `AdminUI.jsx`, `Button`, `expressBridge.js`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `package.json`, `profileService.js`, `next.config.mjs`, `register/page.js`, `[slug]/page.js`?**
  _High betweenness centrality (0.291) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05819916517590936 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `[slug]/page.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13472706155632985 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `analyticsController.js`, `expressBridge.js`, `env.js`, `bulkQrController.js`, `bulk-delete/route.js`, `qrController.js`, `ai-settings/route.js`, `reviewController.js`, `profileController.js`, `bulk-group/route.js`, `Architecture`, `rename/route.js`, `generate-brand-icons.mjs`, `billingController.js`, `OutPresence - Master Plan`, `[slug]/page.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `bulkQrController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08735632183908046 - nodes in this community are weakly interconnected._