# Graph Report - OutPresence  (2026-11-22)

## Corpus Check
- 178 files · ~108,960 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 953 nodes · 2483 edges · 52 communities (45 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dfbd7262`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- START HERE
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- seed.mjs
- aiProviderService.js
- StudioPage.jsx
- print-templates/route.js
- profiles/business/[businessId]/route.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- qrController.js
- adminController.js
- api.js
- AdminSidebar.jsx
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- assign-by-code/route.js
- SettingsPage.jsx
- bulk-delete/route.js
- sync-businesses/route.js
- subscription/[businessId]/route.js
- Domain Docs
- Issue tracker: Local Markdown
- register/page.js
- Local setup
- OutPresence - Master Plan
- Button
- rename/route.js
- Architecture
- bug_report.md
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- generate-stand-image/route.js
- reviewController.js
- compilerOptions
- opencode.json
- bulk-group/route.js
- cardCompositor.js
- ai-settings/route.js
- expressBridge.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `AccountsPage()` - 37 edges
4. `react` - 37 edges
5. `success()` - 36 edges
6. `useAuth()` - 35 edges
7. `lucide-react` - 35 edges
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
- `7. The Express bridge (important, temporary)` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js
- `8. Endpoint map` --references--> `expressRoute()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/expressBridge.js

## Import Cycles
- None detected.

## Communities (52 total, 7 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.05
Nodes (106): Conventions, Code conventions, Response envelope, mongoose, dynamic, GET, POST, DELETE (+98 more)

### Community 1 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 2 - "profileService.js"
Cohesion: 0.10
Nodes (32): dynamic, GET, dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), dynamic, GET() (+24 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.12
Nodes (34): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+26 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.12
Nodes (16): dynamic, POST, dynamic, POST, DELETE, dynamic, GET, PUT (+8 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (18): AdminQrRoute(), metadata, Alert(), Field(), Modal(), Select(), QrRegistryPage(), STATUS_OPTIONS (+10 more)

### Community 7 - "seed.mjs"
Cohesion: 0.20
Nodes (11): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+3 more)

### Community 8 - "aiProviderService.js"
Cohesion: 0.22
Nodes (13): logger, buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, generateAiReviewWithFallback(), tryProviderKey(), generateTextWithConfiguredAi() (+5 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.07
Nodes (34): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi() (+26 more)

### Community 10 - "print-templates/route.js"
Cohesion: 0.40
Nodes (3): dynamic, GET, getPrintTemplates()

### Community 11 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.08
Nodes (32): dynamic, GET, dynamic, POST, CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS (+24 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.11
Nodes (24): AdminOnboardingRoute(), metadata, generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), regenerateKeywords(), runScrape() (+16 more)

### Community 14 - "qrController.js"
Cohesion: 0.14
Nodes (14): dynamic, GET, dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById() (+6 more)

### Community 15 - "adminController.js"
Cohesion: 0.09
Nodes (18): dynamic, POST, dynamic, GET, dynamic, GET, dynamic, POST (+10 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "AdminSidebar.jsx"
Cohesion: 0.17
Nodes (13): AuthLayout(), DashboardLayout(), NotFound(), features, LandingPage(), steps, AdminSidebar(), initials() (+5 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.08
Nodes (28): AdminAccountsRoute(), metadata, CopyButton(), Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM (+20 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+34 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "assign-by-code/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, assignByCode()

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 24 - "sync-businesses/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, syncExistingBusinesses()

### Community 25 - "subscription/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSubscription()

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
Cohesion: 0.11
Nodes (19): 6. Public surface (the customer-facing path), 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 5. API surface (all live) (+11 more)

### Community 33 - "Button"
Cohesion: 0.08
Nodes (33): lucide-react, next, react, AdminLayout(), TITLES, LoginPage(), ACTION_LABELS, DashboardAnalyticsPage() (+25 more)

### Community 34 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 35 - "Architecture"
Cohesion: 0.22
Nodes (9): 1. One-process model, 2. Layers, 3. Request lifecycle, 4. Authentication and tenancy, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+1 more)

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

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

### Community 45 - "generate-stand-image/route.js"
Cohesion: 0.29
Nodes (5): dynamic, POST, generateStandImage(), SystemSetting, systemSettingSchema

### Community 46 - "reviewController.js"
Cohesion: 0.10
Nodes (20): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+12 more)

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 51 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 55 - "cardCompositor.js"
Cohesion: 0.16
Nodes (10): ICONS_DIR, PUB_DIR, dynamic, POST, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 61 - "ai-settings/route.js"
Cohesion: 0.25
Nodes (10): dynamic, GET, PUT, getAiSettings(), updateAiSettings(), getAiConfig(), invalidateAiConfigCache(), maskKey() (+2 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.11
Nodes (19): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, POST (+11 more)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `businessService.js`, `profileService.js`, `AdminUI.jsx`, `expressBridge.js`, `Button`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `package.json`, `next.config.mjs`, `register/page.js`?**
  _High betweenness centrality (0.304) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05194286285086405 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09966777408637874 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `profileService.js`, `bulkQrController.js`, `print-templates/route.js`, `profiles/business/[businessId]/route.js`, `PublicProfilePage.jsx`, `qrController.js`, `adminController.js`, `assign-by-code/route.js`, `bulk-delete/route.js`, `sync-businesses/route.js`, `subscription/[businessId]/route.js`, `OutPresence - Master Plan`, `rename/route.js`, `Architecture`, `generate-stand-image/route.js`, `reviewController.js`, `bulk-group/route.js`, `cardCompositor.js`, `ai-settings/route.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12473572938689217 - nodes in this community are weakly interconnected._