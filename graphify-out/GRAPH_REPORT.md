# Graph Report - OutPresence  (2026-11-25)

## Corpus Check
- 189 files · ~122,351 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 3, (none) 2, .css 2)

## Summary
- 1036 nodes · 2695 edges · 60 communities (50 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `08342290`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- success
- env.js
- profileService.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- qrService.js
- googleProfileScraper.js
- StudioPage.jsx
- adminController.js
- http.js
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
- qrController.js
- businessService.js
- QRService
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- OutPresence - Master Plan
- StoryCardScenes.jsx
- BusinessesPage.jsx
- lucide-react
- (admin)/layout.js
- bug_report.md
- auth.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- DashboardReviewsPage
- PULL_REQUEST_TEMPLATE.md
- success
- START HERE
- compilerOptions
- 7. Roadmap
- LandingInteractive.jsx
- opencode.json
- TestimonialsMarquee.jsx
- rateLimit.js
- profiles/business/[businessId]/route.js
- build.mjs
- resolvePublicOrigin
- expressBridge.js
- register/page.js

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 48 edges
3. `lucide-react` - 44 edges
4. `react` - 41 edges
5. `AccountsPage()` - 37 edges
6. `success()` - 36 edges
7. `useAuth()` - 35 edges
8. `QrRegistryPage()` - 34 edges
9. `next` - 34 edges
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

### Community 0 - "success"
Cohesion: 0.13
Nodes (26): 4. Authentication and tenancy, dynamic, GET, POST, dynamic, POST, dynamic, PATCH (+18 more)

### Community 1 - "env.js"
Cohesion: 0.10
Nodes (22): mongoose, ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans(), dynamic, GET (+14 more)

### Community 2 - "profileService.js"
Cohesion: 0.09
Nodes (37): 1. One-process model, 2. Layers, 3. Request lifecycle, 5. Data model, 6. Public surface (the customer-facing path), 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+29 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.16
Nodes (28): AdminAuditRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn(), EmptyState(), formatDate() (+20 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 5 - "bulkQrController.js"
Cohesion: 0.07
Nodes (29): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+21 more)

### Community 6 - "Button"
Cohesion: 0.12
Nodes (21): AdminQrRoute(), metadata, Alert(), Field(), formatDateTime(), Modal(), Select(), Spinner() (+13 more)

### Community 7 - "qrService.js"
Cohesion: 0.16
Nodes (13): qrcode@^1.5.4, sharp@^0.35.5, qrcode, sharp, ICONS_DIR, PUB_DIR, bakeStandArtwork(), detectCardRegions() (+5 more)

### Community 8 - "googleProfileScraper.js"
Cohesion: 0.26
Nodes (13): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+5 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.07
Nodes (36): AdminStudioRoute(), metadata, ACCENT_SWATCHES, matchPatternGroup(), PATTERN_GROUPS, PRESETS, QUICK_STYLES, StudioPage() (+28 more)

### Community 10 - "adminController.js"
Cohesion: 0.07
Nodes (44): dynamic, GET, dynamic, POST, dynamic, GET, dynamic, POST (+36 more)

### Community 11 - "http.js"
Cohesion: 0.21
Nodes (20): Conventions, Code conventions, Response envelope, PUT, POST, GET, parseOptionalExpiry(), ApiError (+12 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.15
Nodes (18): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape() (+10 more)

### Community 14 - "Contributing"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 15 - "app/page.js"
Cohesion: 0.19
Nodes (17): DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata, BentoReveal(), BusinessPageVisual(), MiniQr() (+9 more)

### Community 16 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "next"
Cohesion: 0.19
Nodes (10): next, AuthLayout(), DashboardLayout(), LoginPage(), NotFound(), NAV, Sidebar(), FOOTER_GROUPS (+2 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (39): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0 (+31 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "adminController.js"
Cohesion: 0.08
Nodes (28): dynamic, POST, dynamic, GET, PUT, dynamic, GET, dynamic (+20 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "qrController.js"
Cohesion: 0.15
Nodes (10): dynamic, GET, dynamic, GET, dynamic, GET, getPrintLayout(), getPrintTemplates() (+2 more)

### Community 24 - "businessService.js"
Cohesion: 0.22
Nodes (11): dynamic, GET, slugify(), uniqueSlug(), AnalyticsEvent, analyticsEventSchema, createBusiness(), DEFAULT_HOURS (+3 more)

### Community 25 - "QRService"
Cohesion: 0.35
Nodes (7): bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getQrCode(), getCompactLogoDataUri(), getRawLogoBuffer(), QRService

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

### Community 31 - "StoryCardScenes.jsx"
Cohesion: 0.26
Nodes (14): Backdrop(), Barista(), Counter(), CounterProps(), GuestFigure(), Owner(), ProfileHead(), ReviewStand() (+6 more)

### Community 32 - "BusinessesPage.jsx"
Cohesion: 0.16
Nodes (14): AdminBusinessesRoute(), metadata, CopyButton(), inputClass, CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM (+6 more)

### Community 33 - "lucide-react"
Cohesion: 0.11
Nodes (25): lucide-react, react, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage(), DashboardProfilePage() (+17 more)

### Community 35 - "(admin)/layout.js"
Cohesion: 0.39
Nodes (6): AdminLayout(), TITLES, AdminSidebar(), initials(), isActive(), NAV_GROUPS

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "auth.js"
Cohesion: 0.28
Nodes (10): POST, dynamic, GET, publicUser(), signToken(), USER_ROLES, Business, businessSchema (+2 more)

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

### Community 44 - "success"
Cohesion: 0.20
Nodes (20): dynamic, GET, POST, DELETE, dynamic, GET, PUT, dynamic (+12 more)

### Community 45 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "7. Roadmap"
Cohesion: 0.40
Nodes (5): 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

### Community 49 - "LandingInteractive.jsx"
Cohesion: 0.27
Nodes (7): gsap, ArrowButton(), BentoRevealGrid(), LandingHeader(), ManifestoReveal(), NAV_ITEMS, StackingCards()

### Community 51 - "TestimonialsMarquee.jsx"
Cohesion: 0.36
Nodes (8): HairShape(), PROFILE_PORTRAITS, ProfileArt(), TESTIMONIAL_ROWS, TestimonialCard(), TestimonialGroup(), TestimonialRow(), TestimonialsSection()

### Community 54 - "rateLimit.js"
Cohesion: 0.43
Nodes (7): aiLimiter(), apiLimiter(), authLimiter(), buckets, consume(), enforceRateLimit(), sweep()

### Community 55 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 58 - "resolvePublicOrigin"
Cohesion: 0.15
Nodes (14): 7.1 Phase 1 - public surface (shipped), dynamic, POST, dynamic, GET, bakeStandArtworkHandler(), getBulkQrs(), renderSocialPreviewOrRedirect() (+6 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.08
Nodes (27): dynamic, POST, dynamic, POST, dynamic, GET, dynamic, POST (+19 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `BusinessesPage.jsx`, `lucide-react`, `profileService.js`, `(admin)/layout.js`, `next.config.mjs`, `register/page.js`, `AdminUI.jsx`, `Button`, `AuthProvider.jsx`, `StudioPage.jsx`, `expressBridge.js`, `http.js`, `OnboardingPage.jsx`, `app/page.js`, `LandingInteractive.jsx`, `AccountsPage.jsx`, `package.json`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `success` be split into smaller, more focused modules?**
  _Cohesion score 0.13068181818181818 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `BusinessesPage.jsx`, `profileService.js`, `AdminUI.jsx`, `(admin)/layout.js`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `next`, `AccountsPage.jsx`, `package.json`, `LandingInteractive.jsx`, `TestimonialsMarquee.jsx`, `SettingsPage.jsx`, `StoryCardScenes.jsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `env.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09841269841269841 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `BusinessesPage.jsx`, `profileService.js`, `(admin)/layout.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `PublicProfilePage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `next`, `AccountsPage.jsx`, `package.json`, `LandingInteractive.jsx`, `TestimonialsMarquee.jsx`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._