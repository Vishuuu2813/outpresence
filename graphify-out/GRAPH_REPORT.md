# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 180 files · ~111,159 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 975 nodes · 2542 edges · 57 communities (49 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b66f13bd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- businessService.js
- CreateBusinessModal.jsx
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- qrController.js
- googleProfileScraper.js
- StudioPage.jsx
- adminController.js
- opened-google/route.js
- PublicProfilePage.jsx
- OnboardingPage.jsx
- Contributing
- copied/route.js
- api.js
- AdminSidebar.jsx
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- ai-generate-prompt/route.js
- SettingsPage.jsx
- useAuth
- bulk-qr/route.js
- billingController.js
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- StandPatterns.jsx
- profile/page.js
- lucide-react
- Architecture
- bug_report.md
- bulk-qr/[id]/route.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- bulk-group/route.js
- START HERE
- DashboardQrPage
- compilerOptions
- 7. Roadmap
- audit-logs/route.js
- opencode.json
- bake-stand-artwork/route.js
- overview/route.js
- password/route.js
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
9. `StudioPage()` - 31 edges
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

## Communities (57 total, 8 thin omitted)

### Community 0 - "businessService.js"
Cohesion: 0.06
Nodes (98): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+90 more)

### Community 1 - "CreateBusinessModal.jsx"
Cohesion: 0.15
Nodes (13): Spinner(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword(), SCRAPED_CATEGORIES, STEPS (+5 more)

### Community 2 - "profileService.js"
Cohesion: 0.05
Nodes (53): 6. Public surface (the customer-facing path), 5. API surface (all live), 7.1 Phase 1 - public surface (shipped), dynamic, GET, dynamic, GET, PUT (+45 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (32): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+24 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (9): metadata, RootLayout(), viewport, AuthContext, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot() (+1 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (20): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+12 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (22): AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), formatDateTime(), Modal(), Select() (+14 more)

### Community 7 - "qrController.js"
Cohesion: 0.08
Nodes (28): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR, dynamic, GET, dynamic, GET (+20 more)

### Community 8 - "googleProfileScraper.js"
Cohesion: 0.25
Nodes (12): CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain(), scrapeGoogleProfile() (+4 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (24): qrcode, AdminStudioRoute(), metadata, ACCENT_SWATCHES, matchPatternGroup(), PATTERN_GROUPS, PRESETS, QUICK_STYLES (+16 more)

### Community 10 - "adminController.js"
Cohesion: 0.10
Nodes (38): dynamic, GET, PUT, generateStandImage(), getAiSettings(), getAllUsers(), updateAiSettings(), generateDraft() (+30 more)

### Community 11 - "opened-google/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markOpenedGoogle()

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.08
Nodes (34): dynamic, GET, dynamic, POST, CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS (+26 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.16
Nodes (18): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), regenerateKeywords() (+10 more)

### Community 14 - "Contributing"
Cohesion: 0.40
Nodes (5): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break

### Community 15 - "copied/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markCopied()

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "AdminSidebar.jsx"
Cohesion: 0.12
Nodes (15): next, AuthLayout(), metadata, LoginPage(), NotFound(), FAQS, homeJsonLd(), LandingPage() (+7 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (39): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+31 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "useAuth"
Cohesion: 0.27
Nodes (10): AdminLayout(), TITLES, DashboardLayout(), AdminSidebar(), initials(), isActive(), NAV_GROUPS, useAuth() (+2 more)

### Community 24 - "bulk-qr/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getBulkQrs()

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

### Community 31 - "StandPatterns.jsx"
Cohesion: 0.36
Nodes (11): GoogleGLogo(), InstagramIcon(), MapPinIcon(), NfcWaveIcon(), PatternLogo(), PhoneCallIcon(), ScannableQr(), StandFooterDock() (+3 more)

### Community 32 - "profile/page.js"
Cohesion: 0.39
Nodes (4): DashboardProfilePage(), ImageUpload(), downscaleImageIfNeeded(), formatImageUrl()

### Community 33 - "lucide-react"
Cohesion: 0.15
Nodes (14): lucide-react, react, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage(), MODES (+6 more)

### Community 35 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "bulk-qr/[id]/route.js"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PUT, assignOrUpdateQr(), deleteBulkQr()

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
Cohesion: 0.14
Nodes (14): Workflow, ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), 1. What already works, 2. What is NOT built yet (this is the work) (+6 more)

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "7. Roadmap"
Cohesion: 0.40
Nodes (5): 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 49 - "audit-logs/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getAuditLogs()

### Community 51 - "bake-stand-artwork/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bakeStandArtworkHandler()

### Community 54 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 55 - "password/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 66 - "expressBridge.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, GET (+15 more)

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `AdminSidebar.jsx` to `profile/page.js`, `lucide-react`, `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `expressBridge.js`, `Button`, `businessService.js`, `StudioPage.jsx`, `OnboardingPage.jsx`, `AccountsPage.jsx`, `package.json`, `useAuth`?**
  _High betweenness centrality (0.288) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `businessService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05917814960629921 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `profile/page.js`, `CreateBusinessModal.jsx`, `profileService.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `AdminSidebar.jsx`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `useAuth`, `StandPatterns.jsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `CreateBusinessModal.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14705882352941177 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `businessService.js`, `profileService.js`, `bulkQrController.js`, `qrController.js`, `adminController.js`, `opened-google/route.js`, `PublicProfilePage.jsx`, `copied/route.js`, `ai-generate-prompt/route.js`, `bulk-qr/route.js`, `billingController.js`, `OutPresence - Master Plan`, `Architecture`, `bulk-qr/[id]/route.js`, `bulk-group/route.js`, `audit-logs/route.js`, `bake-stand-artwork/route.js`, `overview/route.js`, `password/route.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0532724505327245 - nodes in this community are weakly interconnected._