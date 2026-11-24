# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 187 files · ~119,665 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .ico 1)

## Summary
- 1019 nodes · 2654 edges · 73 communities (60 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `38937cf4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- http.js
- PublicProfilePage.jsx
- profileService.js
- AdminUI.jsx
- adminController.js
- bulkQrController.js
- Button
- qrController.js
- seed.mjs
- StudioPage.jsx
- ai-settings/route.js
- profileController.js
- cardCompositor.js
- OnboardingPage.jsx
- reviewController.js
- success
- analyticsService.js
- app/page.js
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- Architecture
- SettingsPage.jsx
- api.js
- app/layout.js
- requireUser
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- auth.js
- delete/route.js
- Button
- DashboardReviewsPage
- bug_report.md
- reviewController.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- googleProfileScraper.js
- PULL_REQUEST_TEMPLATE.md
- audit-logs/route.js
- bulk-delete/route.js
- lucide-react
- compilerOptions
- scrape-google-profile/route.js
- package.json
- opencode.json
- useAuth
- react
- register/page.js
- googlePlacesService.js
- CreateBusinessModal.jsx
- START HERE
- rateLimit.js
- scripts
- bulk-group/route.js
- password/route.js
- plans/route.js
- change-plan/route.js
- subscription/[businessId]/route.js
- expressBridge.js
- copied/route.js
- profile/page.js
- bcryptjs
- cheerio
- jszip
- openai@^4.82.0

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 44 edges
4. `react` - 42 edges
5. `AccountsPage()` - 37 edges
6. `success()` - 36 edges
7. `useAuth()` - 35 edges
8. `QrRegistryPage()` - 34 edges
9. `StudioPage()` - 32 edges
10. `next` - 31 edges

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

## Communities (73 total, 13 thin omitted)

### Community 0 - "http.js"
Cohesion: 0.20
Nodes (20): Conventions, Code conventions, Response envelope, PUT, POST, GET, parseOptionalExpiry(), ApiError (+12 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 2 - "profileService.js"
Cohesion: 0.11
Nodes (29): dynamic, GET, dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), dynamic, GET() (+21 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (34): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+26 more)

### Community 4 - "adminController.js"
Cohesion: 0.09
Nodes (30): mongoose, dynamic, GET, bakeStandArtworkHandler(), generateStandImage(), getAllUsers(), slugify(), uniqueSlug() (+22 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, POST, dynamic, PUT, DELETE, dynamic (+15 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (19): AdminQrRoute(), metadata, Alert(), Field(), Modal(), Select(), StatusPill(), QrRegistryPage() (+11 more)

### Community 7 - "qrController.js"
Cohesion: 0.12
Nodes (17): dynamic, GET, dynamic, GET, dynamic, GET, dynamic, GET (+9 more)

### Community 8 - "seed.mjs"
Cohesion: 0.20
Nodes (11): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+3 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (37): AdminStudioRoute(), metadata, ACCENT_SWATCHES, matchPatternGroup(), PATTERN_GROUPS, PRESETS, QUICK_STYLES, StudioPage() (+29 more)

### Community 10 - "ai-settings/route.js"
Cohesion: 0.25
Nodes (10): dynamic, GET, PUT, getAiSettings(), updateAiSettings(), getAiConfig(), invalidateAiConfigCache(), maskKey() (+2 more)

### Community 11 - "profileController.js"
Cohesion: 0.15
Nodes (13): dynamic, GET, PUT, dynamic, POST, dynamic, GET, getProfileByBusinessId() (+5 more)

### Community 12 - "cardCompositor.js"
Cohesion: 0.16
Nodes (10): qrcode@^1.5.4, sharp@^0.35.5, qrcode, sharp, ICONS_DIR, PUB_DIR, detectCardRegions(), loadImageBuffer() (+2 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.16
Nodes (17): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape() (+9 more)

### Community 14 - "reviewController.js"
Cohesion: 0.23
Nodes (19): getReadyReview(), buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, generateAiReviewWithFallback(), runGenerationAttempt(), generateTextWithConfiguredAi() (+11 more)

### Community 15 - "success"
Cohesion: 0.21
Nodes (20): dynamic, GET, POST, DELETE, dynamic, GET, PUT, dynamic (+12 more)

### Community 16 - "analyticsService.js"
Cohesion: 0.18
Nodes (9): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent(), logger, AnalyticsService (+1 more)

### Community 17 - "app/page.js"
Cohesion: 0.08
Nodes (46): gsap, DEMO_AVATARS, DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata, ArrowButton() (+38 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6, react@^19.0.0 (+6 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "Architecture"
Cohesion: 0.22
Nodes (9): 1. One-process model, 2. Layers, 3. Request lifecycle, 4. Authentication and tenancy, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+1 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 24 - "app/layout.js"
Cohesion: 0.24
Nodes (9): metadata, RootLayout(), viewport, AuthContext, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot() (+1 more)

### Community 25 - "requireUser"
Cohesion: 0.23
Nodes (14): GET, dynamic, POST, dynamic, PATCH, dynamic, GET, PUT (+6 more)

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

### Community 31 - "auth.js"
Cohesion: 0.25
Nodes (11): POST, dynamic, GET, extractToken(), optionalUser(), publicUser(), signToken(), USER_ROLES (+3 more)

### Community 32 - "delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, deleteGroup()

### Community 33 - "Button"
Cohesion: 0.19
Nodes (12): DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage(), TONE_OPTIONS, A4_LAYOUTS, BulkPrintSheetModal(), Badge(), TONES (+4 more)

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "reviewController.js"
Cohesion: 0.15
Nodes (11): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+3 more)

### Community 38 - "OutPresence"
Cohesion: 0.25
Nodes (8): Documentation, Environment variables, OutPresence, Project structure, Quick start, Scripts, What is next, What works today

### Community 40 - "Qoder bootstrap prompts"
Cohesion: 0.29
Nodes (7): 1. Cold start - fresh clone, brand new chat, 2. Resume - "continue exactly where it stopped", 3. Phase prompts, 4. Audit / "is this actually done?", 5. Rules the agent must never break, 6. If the agent looks lost, Qoder bootstrap prompts

### Community 41 - "feature_request.md"
Cohesion: 0.29
Nodes (6): Alternatives considered, Data touched, Definition of done, Problem, Proposed behaviour, Which part of the roadmap

### Community 42 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (14): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+6 more)

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 44 - "audit-logs/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getAuditLogs()

### Community 45 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 46 - "lucide-react"
Cohesion: 0.21
Nodes (8): lucide-react, ACTION_LABELS, DashboardAnalyticsPage(), AssetActivationForm(), CARD_TYPE_LABELS, UnassignedAssetPage(), StatCard(), TONES

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "scrape-google-profile/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 49 - "package.json"
Cohesion: 0.21
Nodes (11): description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private, version (+3 more)

### Community 51 - "useAuth"
Cohesion: 0.13
Nodes (17): next, AdminLayout(), TITLES, AuthLayout(), DashboardLayout(), LoginPage(), NotFound(), AdminSidebar() (+9 more)

### Community 54 - "react"
Cohesion: 0.24
Nodes (4): react, DashboardQrPage(), MODES, NfcWebWriterCard()

### Community 56 - "googlePlacesService.js"
Cohesion: 0.33
Nodes (8): dynamic, Business, businessSchema, extractPlaceIdFromInput(), fetchPlaceDetailsV1(), normalizePlacesReviews(), searchPlaceIdV1(), syncGooglePlaces()

### Community 57 - "CreateBusinessModal.jsx"
Cohesion: 0.29
Nodes (9): CopyButton(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword(), SCRAPED_CATEGORIES, STEPS (+1 more)

### Community 58 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 59 - "rateLimit.js"
Cohesion: 0.43
Nodes (7): aiLimiter(), apiLimiter(), authLimiter(), buckets, consume(), enforceRateLimit(), sweep()

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 61 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 62 - "password/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 63 - "plans/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getPlans()

### Community 64 - "change-plan/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, changePlan()

### Community 65 - "subscription/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSubscription()

### Community 66 - "expressBridge.js"
Cohesion: 0.11
Nodes (19): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+11 more)

### Community 67 - "copied/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markCopied()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `useAuth` to `http.js`, `Button`, `profileService.js`, `AdminUI.jsx`, `profile/page.js`, `expressBridge.js`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `package.json`, `app/page.js`, `dependencies`, `AccountsPage.jsx`, `react`, `register/page.js`, `app/layout.js`?**
  _High betweenness centrality (0.270) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Button`, `profileService.js`, `AdminUI.jsx`, `profile/page.js`, `PublicProfilePage.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `lucide-react`, `package.json`, `AccountsPage.jsx`, `dependencies`, `useAuth`, `app/page.js`, `SettingsPage.jsx`, `app/layout.js`, `CreateBusinessModal.jsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10897435897435898 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `Button`, `PublicProfilePage.jsx`, `AdminUI.jsx`, `profile/page.js`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `package.json`, `app/page.js`, `dependencies`, `useAuth`, `AccountsPage.jsx`, `react`, `SettingsPage.jsx`, `CreateBusinessModal.jsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12896405919661733 - nodes in this community are weakly interconnected._