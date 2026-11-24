# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 187 files · ~119,535 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .ico 1)

## Summary
- 1018 nodes · 2649 edges · 55 communities (46 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25578836`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- StoryCardScenes.jsx
- PublicProfilePage.jsx
- profileService.js
- AdminUI.jsx
- businessService.js
- bulkQrController.js
- Button
- qrController.js
- seed.mjs
- StudioPage.jsx
- adminController.js
- profiles/business/[businessId]/route.js
- cardCompositor.js
- OnboardingPage.jsx
- reviewController.js
- (admin)/layout.js
- analyticsService.js
- app/page.js
- AccountsPage.jsx
- package.json
- AGENTS.md - working rules for OutPresence
- Architecture
- SettingsPage.jsx
- BentoVisuals.jsx
- app/layout.js
- TestimonialsMarquee.jsx
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- bulk-qr/[id]/route.js
- print-templates/route.js
- Button
- DashboardReviewsPage
- bug_report.md
- reviewController.js
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- googleProfileScraper.js
- PULL_REQUEST_TEMPLATE.md
- bulk-delete/route.js
- compilerOptions
- opencode.json
- useAuth
- register/page.js
- START HERE
- bulk-group/route.js
- billingController.js
- expressBridge.js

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

## Communities (55 total, 9 thin omitted)

### Community 0 - "StoryCardScenes.jsx"
Cohesion: 0.26
Nodes (14): Backdrop(), Barista(), Counter(), CounterProps(), GuestFigure(), Owner(), ProfileHead(), ReviewStand() (+6 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (27): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+19 more)

### Community 2 - "profileService.js"
Cohesion: 0.06
Nodes (51): 6. Public surface (the customer-facing path), 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 5. API surface (all live) (+43 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.12
Nodes (33): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+25 more)

### Community 4 - "businessService.js"
Cohesion: 0.05
Nodes (105): Conventions, Code conventions, 4. Authentication and tenancy, Response envelope, mongoose, dynamic, GET, POST (+97 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (20): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, PUT (+12 more)

### Community 6 - "Button"
Cohesion: 0.10
Nodes (30): AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), formatDateTime(), inputClass, Modal() (+22 more)

### Community 7 - "qrController.js"
Cohesion: 0.14
Nodes (14): dynamic, GET, dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById() (+6 more)

### Community 8 - "seed.mjs"
Cohesion: 0.20
Nodes (11): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+3 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.08
Nodes (30): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleAssignQrCode(), handleDownload300Dpi(), handlePrintDirect() (+22 more)

### Community 10 - "adminController.js"
Cohesion: 0.10
Nodes (23): dynamic, POST, dynamic, GET, PUT, dynamic, GET, dynamic (+15 more)

### Community 11 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "cardCompositor.js"
Cohesion: 0.16
Nodes (10): ICONS_DIR, PUB_DIR, dynamic, POST, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.15
Nodes (18): AdminOnboardingRoute(), metadata, buildBusinessLoginEmail(), generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape() (+10 more)

### Community 14 - "reviewController.js"
Cohesion: 0.20
Nodes (21): getReadyReview(), SystemSetting, systemSettingSchema, buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, generateAiReviewWithFallback() (+13 more)

### Community 15 - "(admin)/layout.js"
Cohesion: 0.39
Nodes (6): AdminLayout(), TITLES, AdminSidebar(), initials(), isActive(), NAV_GROUPS

### Community 16 - "analyticsService.js"
Cohesion: 0.17
Nodes (9): dynamic, GET, dynamic, POST, getBusinessDashboard(), recordPublicEvent(), logger, AnalyticsService (+1 more)

### Community 17 - "app/page.js"
Cohesion: 0.16
Nodes (17): gsap, DEMO_AVATARS, DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata, ArrowButton() (+9 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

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

### Community 23 - "BentoVisuals.jsx"
Cohesion: 0.46
Nodes (7): BentoReveal(), BusinessPageVisual(), MiniQr(), MiniStars(), PrintStudioVisual(), ReportingVisual(), ReviewFlowVisual()

### Community 24 - "app/layout.js"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 25 - "TestimonialsMarquee.jsx"
Cohesion: 0.43
Nodes (7): HairShape(), ProfileArt(), TESTIMONIAL_ROWS, TestimonialCard(), TestimonialGroup(), TestimonialRow(), TestimonialsSection()

### Community 26 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 27 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 29 - "Local setup"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. Clone and install, 3. Environment variables, 4. Seed the database, 5. Run it, 6. Project scripts, 7. Runtime folders, 8. Troubleshooting (+2 more)

### Community 30 - "bulk-qr/[id]/route.js"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PUT, assignOrUpdateQr(), deleteBulkQr()

### Community 31 - "print-templates/route.js"
Cohesion: 0.40
Nodes (3): dynamic, GET, getPrintTemplates()

### Community 33 - "Button"
Cohesion: 0.07
Nodes (41): lucide-react, react, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage(), DashboardOverviewPage(), DashboardProfilePage() (+33 more)

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "reviewController.js"
Cohesion: 0.11
Nodes (16): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+8 more)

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
Cohesion: 0.26
Nodes (13): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+5 more)

### Community 43 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 45 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 51 - "useAuth"
Cohesion: 0.19
Nodes (10): next, AuthLayout(), DashboardLayout(), LoginPage(), NotFound(), NAV, Sidebar(), FOOTER_GROUPS (+2 more)

### Community 58 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 61 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 63 - "billingController.js"
Cohesion: 0.16
Nodes (11): dynamic, GET, dynamic, POST, dynamic, GET, changePlan(), getPlans() (+3 more)

### Community 66 - "expressBridge.js"
Cohesion: 0.11
Nodes (19): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, POST (+11 more)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `useAuth` to `next.config.mjs`, `Button`, `profileService.js`, `AdminUI.jsx`, `expressBridge.js`, `businessService.js`, `Button`, `OnboardingPage.jsx`, `(admin)/layout.js`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `register/page.js`?**
  _High betweenness centrality (0.278) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `StoryCardScenes.jsx`, `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `(admin)/layout.js`, `app/page.js`, `AccountsPage.jsx`, `useAuth`, `package.json`, `SettingsPage.jsx`, `BentoVisuals.jsx`, `TestimonialsMarquee.jsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.058699101004759384 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `(admin)/layout.js`, `app/page.js`, `AccountsPage.jsx`, `package.json`, `useAuth`, `SettingsPage.jsx`, `BentoVisuals.jsx`, `app/layout.js`, `TestimonialsMarquee.jsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12427409988385599 - nodes in this community are weakly interconnected._