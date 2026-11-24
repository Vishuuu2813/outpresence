# Graph Report - OutPresence  (2026-11-24)

## Corpus Check
- 188 files · ~121,753 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 3, (none) 2, .css 2)

## Summary
- 1020 nodes · 2661 edges · 70 communities (57 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `793e5910`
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
- ai-generate-prompt/route.js
- profiles/business/[businessId]/route.js
- cardCompositor.js
- OnboardingPage.jsx
- aiProviderService.js
- rateLimit.js
- StoryCardScenes.jsx
- app/page.js
- AccountsPage.jsx
- dependencies
- AGENTS.md - working rules for OutPresence
- OutPresence - Master Plan
- SettingsPage.jsx
- success
- auth.js
- package.json
- Domain Docs
- Issue tracker: Local Markdown
- login/layout.js
- Local setup
- aiReplyService.js
- api.js
- http.js
- Button
- DashboardReviewsPage
- bug_report.md
- scripts
- OutPresence
- Qoder bootstrap prompts
- feature_request.md
- googleProfileScraper.js
- PULL_REQUEST_TEMPLATE.md
- sync-businesses/route.js
- bulk-delete/route.js
- password/route.js
- compilerOptions
- subscription/[businessId]/route.js
- app/layout.js
- opencode.json
- next
- bcryptjs
- cheerio
- jszip
- openai@^4.82.0
- START HERE
- LandingInteractive.jsx
- TestimonialsMarquee.jsx
- Architecture
- generate-brand-icons.mjs
- plans/route.js
- bulk-qr/[id]/route.js
- overview/route.js
- expressBridge.js
- change-plan/route.js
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
10. `StudioPage()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Guardrails` --references--> `updateBusiness()`  [INFERRED]
  AGENTS.md → src/services/businessService.js
- `5. Rules the agent must never break` --references--> `requireTenant()`  [INFERRED]
  docs/BOOTSTRAP_PROMPT.md → src/lib/auth.js
- `4. Data model` --references--> `requireTenant()`  [INFERRED]
  plan.md → src/lib/auth.js
- `5. Ground rules` --references--> `requireTenant()`  [INFERRED]
  START.md → src/lib/auth.js
- `9. Adding a feature` --references--> `handler()`  [INFERRED]
  docs/ARCHITECTURE.md → src/lib/http.js

## Import Cycles
- None detected.

## Communities (70 total, 13 thin omitted)

### Community 0 - "http.js"
Cohesion: 0.32
Nodes (12): PUT, parseOptionalExpiry(), ApiError, badRequest(), notFound(), createUser(), deleteUser(), getUserDetails() (+4 more)

### Community 1 - "PublicProfilePage.jsx"
Cohesion: 0.08
Nodes (34): dynamic, GET, dynamic, POST, CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS (+26 more)

### Community 2 - "profileService.js"
Cohesion: 0.09
Nodes (33): dynamic, GET, GET, dynamic, loadProfile, localBusinessJsonLd(), PublicProfileRoute(), dynamic (+25 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (33): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+25 more)

### Community 4 - "adminController.js"
Cohesion: 0.10
Nodes (27): mongoose, generateStandImage(), getPublicProfile(), pairAsset(), renderSocialPreviewOrRedirect(), slugify(), uniqueSlug(), AnalyticsEvent (+19 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.09
Nodes (19): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+11 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (20): AdminQrRoute(), metadata, Alert(), Field(), formatDateTime(), Modal(), Select(), StatusPill() (+12 more)

### Community 7 - "qrController.js"
Cohesion: 0.11
Nodes (17): dynamic, GET, dynamic, GET, dynamic, GET, dynamic, GET (+9 more)

### Community 8 - "seed.mjs"
Cohesion: 0.20
Nodes (11): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+3 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.07
Nodes (39): AdminStudioRoute(), metadata, ACCENT_SWATCHES, matchPatternGroup(), PATTERN_GROUPS, PRESETS, QUICK_STYLES, StudioPage() (+31 more)

### Community 10 - "ai-generate-prompt/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 11 - "profiles/business/[businessId]/route.js"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "cardCompositor.js"
Cohesion: 0.31
Nodes (7): qrcode@^1.5.4, qrcode, bakeStandArtwork(), detectCardRegions(), loadImageBuffer(), resolveLocalPath(), uploadsDir

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.11
Nodes (26): AdminOnboardingRoute(), metadata, CopyButton(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword() (+18 more)

### Community 14 - "aiProviderService.js"
Cohesion: 0.08
Nodes (44): dynamic, GET, PUT, dynamic, GET, dynamic, POST, dynamic (+36 more)

### Community 15 - "rateLimit.js"
Cohesion: 0.22
Nodes (15): DELETE, dynamic, GET, PUT, dynamic, PUT, requireSuperAdmin(), aiLimiter() (+7 more)

### Community 16 - "StoryCardScenes.jsx"
Cohesion: 0.26
Nodes (14): Backdrop(), Barista(), Counter(), CounterProps(), GuestFigure(), Owner(), ProfileHead(), ReviewStand() (+6 more)

### Community 17 - "app/page.js"
Cohesion: 0.19
Nodes (17): DEMO_BRANDS, FAQS, homeJsonLd(), LandingPage(), metadata, BentoReveal(), BusinessPageVisual(), MiniQr() (+9 more)

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, gsap@^3.15.1, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6, react@^19.0.0 (+6 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "OutPresence - Master Plan"
Cohesion: 0.11
Nodes (19): 6. Public surface (the customer-facing path), 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 5. API surface (all live) (+11 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (9): AdminSettingsRoute(), metadata, inputClass, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS (+1 more)

### Community 23 - "success"
Cohesion: 0.14
Nodes (30): dynamic, GET, POST, DELETE, dynamic, GET, PUT, dynamic (+22 more)

### Community 24 - "auth.js"
Cohesion: 0.28
Nodes (10): POST, dynamic, GET, publicUser(), signToken(), USER_ROLES, Business, businessSchema (+2 more)

### Community 25 - "package.json"
Cohesion: 0.21
Nodes (11): description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private, version (+3 more)

### Community 26 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 27 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 29 - "Local setup"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. Clone and install, 3. Environment variables, 4. Seed the database, 5. Run it, 6. Project scripts, 7. Runtime folders, 8. Troubleshooting (+2 more)

### Community 30 - "aiReplyService.js"
Cohesion: 0.32
Nodes (9): ReviewReply, reviewReplySchema, buildLocalFallbackReply(), generateReviewReply(), extractPlaceIdFromInput(), fetchPlaceDetailsV1(), normalizePlacesReviews(), searchPlaceIdV1() (+1 more)

### Community 31 - "api.js"
Cohesion: 0.26
Nodes (10): ApiError, authToken, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 32 - "http.js"
Cohesion: 0.24
Nodes (11): Conventions, Code conventions, Response envelope, dynamic, GET, POST, POST, getAllUsers() (+3 more)

### Community 33 - "Button"
Cohesion: 0.11
Nodes (24): lucide-react, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage(), DashboardBusinessesPage() (+16 more)

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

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

### Community 44 - "sync-businesses/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, syncExistingBusinesses()

### Community 45 - "bulk-delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkDeleteQr()

### Community 46 - "password/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "subscription/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSubscription()

### Community 49 - "app/layout.js"
Cohesion: 0.24
Nodes (8): metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot(), FontLoader()

### Community 51 - "next"
Cohesion: 0.16
Nodes (14): next, AuthLayout(), DashboardLayout(), LoginPage(), NotFound(), AdminSidebar(), initials(), isActive() (+6 more)

### Community 58 - "START HERE"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 59 - "LandingInteractive.jsx"
Cohesion: 0.27
Nodes (7): gsap, ArrowButton(), BentoRevealGrid(), LandingHeader(), ManifestoReveal(), NAV_ITEMS, StackingCards()

### Community 60 - "TestimonialsMarquee.jsx"
Cohesion: 0.36
Nodes (8): HairShape(), PROFILE_PORTRAITS, ProfileArt(), TESTIMONIAL_ROWS, TestimonialCard(), TestimonialGroup(), TestimonialRow(), TestimonialsSection()

### Community 61 - "Architecture"
Cohesion: 0.22
Nodes (9): 1. One-process model, 2. Layers, 3. Request lifecycle, 4. Authentication and tenancy, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+1 more)

### Community 62 - "generate-brand-icons.mjs"
Cohesion: 0.29
Nodes (4): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR

### Community 63 - "plans/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getPlans()

### Community 64 - "bulk-qr/[id]/route.js"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PUT, assignOrUpdateQr(), deleteBulkQr()

### Community 65 - "overview/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 66 - "expressBridge.js"
Cohesion: 0.09
Nodes (24): dynamic, GET, dynamic, POST, dynamic, POST, dynamic, POST (+16 more)

### Community 67 - "change-plan/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, changePlan()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `http.js`, `Button`, `profileService.js`, `AdminUI.jsx`, `next.config.mjs`, `register/page.js`, `Button`, `expressBridge.js`, `StudioPage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `app/layout.js`, `package.json`, `LandingInteractive.jsx`?**
  _High betweenness centrality (0.283) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PublicProfilePage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0797979797979798 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `StoryCardScenes.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `next`, `SettingsPage.jsx`, `package.json`, `LandingInteractive.jsx`, `TestimonialsMarquee.jsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `profileService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09494949494949495 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `PublicProfilePage.jsx`, `profileService.js`, `AdminUI.jsx`, `Button`, `StudioPage.jsx`, `OnboardingPage.jsx`, `app/page.js`, `AccountsPage.jsx`, `dependencies`, `next`, `app/layout.js`, `SettingsPage.jsx`, `package.json`, `LandingInteractive.jsx`, `TestimonialsMarquee.jsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13178294573643412 - nodes in this community are weakly interconnected._