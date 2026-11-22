# Graph Report - OutPresence  (2026-11-22)

## Corpus Check
- 178 files · ~107,592 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .ico 1, .webmanifest 1)

## Summary
- 950 nodes · 2479 edges · 68 communities (59 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4200c142`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- success
- dashboard/businesses/page.js
- env.js
- AdminUI.jsx
- AuthProvider.jsx
- bulkQrController.js
- Button
- billingController.js
- aiProviderService.js
- StudioPage.jsx
- auth.js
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
- adminService.js
- useAuth
- Domain Docs
- Issue tracker: Local Markdown
- analyticsController.js
- Local setup
- OutPresence - Master Plan
- [slug]/page.js
- dashboard/page.js
- Button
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
- adminController.js
- reviewController.js
- compilerOptions
- mongoose
- http.js
- opencode.json
- bulk-group/route.js
- businessService.js
- cardCompositor.js
- next
- QRService
- analyticsService.js
- useAuth
- bulk-qr/generate/route.js
- ai-settings/route.js
- delete/route.js
- bulk-qr/route.js
- reviews/business/[businessId]/route.js
- copied/route.js
- bulk-download/route.js
- qr/[slug]/route.js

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

## Communities (68 total, 9 thin omitted)

### Community 0 - "success"
Cohesion: 0.18
Nodes (26): dynamic, GET, POST, DELETE, dynamic, GET, PUT, dynamic (+18 more)

### Community 1 - "dashboard/businesses/page.js"
Cohesion: 0.27
Nodes (5): DashboardBillingPage(), DashboardBusinessesPage(), TONE_OPTIONS, Badge(), TONES

### Community 2 - "env.js"
Cohesion: 0.21
Nodes (9): dynamic, GET, dynamic, sitemap(), ENV, isProduction, connectDB(), isDbConnected() (+1 more)

### Community 3 - "AdminUI.jsx"
Cohesion: 0.13
Nodes (34): AdminAuditRoute(), metadata, AdminBusinessesRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn() (+26 more)

### Community 4 - "AuthProvider.jsx"
Cohesion: 0.22
Nodes (10): metadata, RootLayout(), viewport, AuthContext, AuthProvider(), readActiveBizId(), readSnapshot(), writeSnapshot() (+2 more)

### Community 5 - "bulkQrController.js"
Cohesion: 0.14
Nodes (14): dynamic, POST, DELETE, dynamic, GET, PUT, dynamic, POST (+6 more)

### Community 6 - "Button"
Cohesion: 0.13
Nodes (19): AdminQrRoute(), metadata, Alert(), Field(), Modal(), Select(), StatusPill(), QrRegistryPage() (+11 more)

### Community 7 - "billingController.js"
Cohesion: 0.06
Nodes (30): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow, ADMIN_EMAIL, main() (+22 more)

### Community 8 - "aiProviderService.js"
Cohesion: 0.25
Nodes (15): getAiSettings(), updateAiSettings(), buildCategorySystemPrompt(), callGeminiGenerateContent(), callOpenAiCompatible(), DEFAULT_AI_CONFIG, generateAiReviewWithFallback(), tryProviderKey() (+7 more)

### Community 9 - "StudioPage.jsx"
Cohesion: 0.09
Nodes (27): AdminStudioRoute(), metadata, DashboardProfilePage(), matchPatternGroup(), StudioPage(), captureCanvasPngDataUrl(), handleDownload300Dpi(), handlePrintDirect() (+19 more)

### Community 10 - "auth.js"
Cohesion: 0.17
Nodes (19): POST, dynamic, GET, extractToken(), optionalUser(), publicUser(), signToken(), USER_ROLES (+11 more)

### Community 11 - "profileController.js"
Cohesion: 0.15
Nodes (14): 7.1 Phase 1 - public surface (shipped), dynamic, GET, PUT, dynamic, GET, getProfileByBusinessId(), getPublicProfile() (+6 more)

### Community 12 - "PublicProfilePage.jsx"
Cohesion: 0.12
Nodes (26): CustomThemeFrame(), categoryLabel(), DAY_ORDER, DEFAULT_SECTIONS, orderedHours(), PublicProfilePage(), SectionCard(), sectionsOf() (+18 more)

### Community 13 - "OnboardingPage.jsx"
Cohesion: 0.11
Nodes (26): AdminOnboardingRoute(), metadata, CopyButton(), CATEGORY_OPTIONS, cityFromAddress(), CreateBusinessModal(), EMPTY_FORM, generatePassword() (+18 more)

### Community 14 - "qrController.js"
Cohesion: 0.15
Nodes (11): dynamic, GET, dynamic, GET, dynamic, GET, getCustomCardDesign(), getPrintLayout() (+3 more)

### Community 15 - "expressBridge.js"
Cohesion: 0.09
Nodes (23): dynamic, POST, dynamic, GET, dynamic, POST, dynamic, POST (+15 more)

### Community 16 - "api.js"
Cohesion: 0.24
Nodes (10): api, ApiError, getCache, inFlight, invalidateApiCache(), parse(), perform(), readCache() (+2 more)

### Community 17 - "next"
Cohesion: 0.33
Nodes (6): AuthLayout(), NotFound(), features, LandingPage(), steps, BrandLogo()

### Community 18 - "AccountsPage.jsx"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "package.json"
Cohesion: 0.06
Nodes (40): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, html2canvas@^1.4.1, jsonwebtoken@^9.0.2, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5 (+32 more)

### Community 20 - "AGENTS.md - working rules for OutPresence"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "googleProfileScraper.js"
Cohesion: 0.23
Nodes (13): scrapeGoogleProfileHandler(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+5 more)

### Community 22 - "SettingsPage.jsx"
Cohesion: 0.16
Nodes (8): AdminSettingsRoute(), metadata, ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER, RANK_LABELS, SettingsPage()

### Community 23 - "profileService.js"
Cohesion: 0.32
Nodes (10): dynamic, GET(), redirectTo(), buildRedirectTarget(), escapeRegex(), findBusinessByPrefix(), isCrawler(), normalizeUrl() (+2 more)

### Community 24 - "adminService.js"
Cohesion: 0.18
Nodes (18): Conventions, dynamic, GET, POST, DELETE, dynamic, GET, PUT (+10 more)

### Community 25 - "useAuth"
Cohesion: 0.39
Nodes (6): AdminLayout(), TITLES, AdminSidebar(), initials(), isActive(), NAV_GROUPS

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
Cohesion: 0.23
Nodes (12): 6. Public surface (the customer-facing path), 5. API surface (all live), dynamic, generateMetadata(), loadProfile, localBusinessJsonLd(), PublicProfileRoute(), AssetActivationForm() (+4 more)

### Community 32 - "dashboard/page.js"
Cohesion: 0.29
Nodes (5): ACTION_LABELS, DashboardAnalyticsPage(), DashboardOverviewPage(), StatCard(), TONES

### Community 33 - "Button"
Cohesion: 0.11
Nodes (20): lucide-react, react, DashboardQrPage(), MODES, inputClass, ACCENT_SWATCHES, PATTERN_GROUPS, PRESETS (+12 more)

### Community 34 - "rename/route.js"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 35 - "Architecture"
Cohesion: 0.25
Nodes (8): 1. One-process model, 2. Layers, 4. Authentication and tenancy, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature, Architecture

### Community 36 - "bug_report.md"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "7. Roadmap"
Cohesion: 0.40
Nodes (5): 7.2 Phase 2 - authenticated app, 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap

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

### Community 45 - "adminController.js"
Cohesion: 0.14
Nodes (12): dynamic, POST, dynamic, GET, generateBusinessAiPrompt(), generateStandImage(), getAllUsers(), getAuditLogs() (+4 more)

### Community 46 - "reviewController.js"
Cohesion: 0.18
Nodes (14): dynamic, POST, dynamic, POST, generateDraft(), getReadyReview(), ReviewDraft, reviewDraftSchema (+6 more)

### Community 47 - "compilerOptions"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "mongoose"
Cohesion: 0.20
Nodes (14): mongoose, dynamic, POST, AuditLog, auditLogSchema, ReviewReply, reviewReplySchema, buildLocalFallbackReply() (+6 more)

### Community 49 - "http.js"
Cohesion: 0.20
Nodes (13): Code conventions, 3. Request lifecycle, Response envelope, POST, GET, errorResponse(), failure(), forbidden() (+5 more)

### Community 51 - "bulk-group/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, bulkAssignGroup()

### Community 54 - "businessService.js"
Cohesion: 0.26
Nodes (11): PUT, parseOptionalExpiry(), badRequest(), slugify(), uniqueSlug(), User, userSchema, createBusiness() (+3 more)

### Community 55 - "cardCompositor.js"
Cohesion: 0.18
Nodes (10): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR, bakeStandArtworkHandler(), bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 57 - "QRService"
Cohesion: 0.57
Nodes (4): bulkDownloadQrZip(), getBulkQrById(), getQrCode(), QRService

### Community 58 - "analyticsService.js"
Cohesion: 0.38
Nodes (4): logger, AnalyticsEvent, analyticsEventSchema, _dedupCache

### Community 59 - "useAuth"
Cohesion: 0.67
Nodes (4): DashboardLayout(), useAuth(), NAV, Sidebar()

### Community 60 - "bulk-qr/generate/route.js"
Cohesion: 0.40
Nodes (4): dynamic, POST, generateBulkQr(), generateRandomCode()

### Community 61 - "ai-settings/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, PUT

### Community 62 - "delete/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, deleteGroup()

### Community 63 - "bulk-qr/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getBulkQrs()

### Community 64 - "reviews/business/[businessId]/route.js"
Cohesion: 0.50
Nodes (3): dynamic, GET, getBusinessReviewDrafts()

### Community 65 - "copied/route.js"
Cohesion: 0.50
Nodes (3): dynamic, POST, markCopied()

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `dashboard/page.js`, `dashboard/businesses/page.js`, `Button`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `login/page.js`, `OnboardingPage.jsx`, `expressBridge.js`, `next`, `AccountsPage.jsx`, `package.json`, `http.js`, `profileService.js`, `useAuth`, `useAuth`, `[slug]/page.js`?**
  _High betweenness centrality (0.304) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `AdminUI.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12896405919661733 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `dashboard/page.js`, `dashboard/businesses/page.js`, `AdminUI.jsx`, `AuthProvider.jsx`, `Button`, `StudioPage.jsx`, `login/page.js`, `OnboardingPage.jsx`, `PublicProfilePage.jsx`, `api.js`, `AccountsPage.jsx`, `package.json`, `SettingsPage.jsx`, `useAuth`, `useAuth`, `[slug]/page.js`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `bulkQrController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1437908496732026 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `expressBridge.js` to `success`, `env.js`, `bulkQrController.js`, `billingController.js`, `profileController.js`, `qrController.js`, `adminService.js`, `analyticsController.js`, `OutPresence - Master Plan`, `[slug]/page.js`, `rename/route.js`, `Architecture`, `adminController.js`, `reviewController.js`, `http.js`, `bulk-group/route.js`, `bulk-qr/generate/route.js`, `ai-settings/route.js`, `delete/route.js`, `bulk-qr/route.js`, `reviews/business/[businessId]/route.js`, `copied/route.js`, `bulk-download/route.js`, `qr/[slug]/route.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.12912912912912913 - nodes in this community are weakly interconnected._