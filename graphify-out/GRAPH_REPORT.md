# Graph Report - OutPresence  (2026-11-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 898 nodes · 2304 edges · 57 communities (49 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `178755c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 54
- Community 55
- Community 56

## God Nodes (most connected - your core abstractions)
1. `expressRoute()` - 50 edges
2. `Button()` - 43 edges
3. `AccountsPage()` - 37 edges
4. `useAuth()` - 35 edges
5. `QrRegistryPage()` - 34 edges
6. `react` - 34 edges
7. `lucide-react` - 32 edges
8. `OnboardingPage()` - 27 edges
9. `Alert()` - 27 edges
10. `next` - 27 edges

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

## Communities (57 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (96): Conventions, Code conventions, Response envelope, mongoose, dynamic, GET, POST, DELETE (+88 more)

### Community 1 - "Community 1"
Cohesion: 0.11
Nodes (32): lucide-react, next, react, AdminLayout(), TITLES, ACTION_LABELS, DashboardAnalyticsPage(), DashboardBillingPage() (+24 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (35): 6. Public surface (the customer-facing path), 5. API surface (all live), dynamic, GET, dynamic, generateMetadata(), loadProfile, localBusinessJsonLd() (+27 more)

### Community 3 - "Community 3"
Cohesion: 0.17
Nodes (26): AdminAuditRoute(), metadata, AdminOverviewRoute(), metadata, ALERT_TONES, cn(), EmptyState(), formatDate() (+18 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (14): 7.2 Phase 2 - authenticated app, LoginPage(), metadata, RootLayout(), viewport, AuthProvider(), readActiveBizId(), readSnapshot() (+6 more)

### Community 5 - "Community 5"
Cohesion: 0.09
Nodes (22): dynamic, POST, dynamic, POST, dynamic, POST, dynamic, POST (+14 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (35): AdminBusinessesRoute(), metadata, AdminQrRoute(), metadata, Alert(), CopyButton(), Field(), formatDateTime() (+27 more)

### Community 7 - "Community 7"
Cohesion: 0.22
Nodes (8): 1. What already works, 2. What is NOT built yet (this is the work), 3. The command, 4. First run on a new machine, 5. Ground rules, 6. Where things are, 7. Truth sources, START HERE

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (39): dynamic, GET, PUT, dynamic, GET, dynamic, POST, dynamic (+31 more)

### Community 9 - "Community 9"
Cohesion: 0.11
Nodes (23): AdminStudioRoute(), metadata, matchPatternGroup(), StudioPage(), handleDownload300Dpi(), handlePrintDirect(), handleRemoveBackground(), prepareCanvasImagesForCapture() (+15 more)

### Community 10 - "Community 10"
Cohesion: 0.50
Nodes (3): dynamic, GET, getAuditLogs()

### Community 11 - "Community 11"
Cohesion: 0.33
Nodes (5): dynamic, GET, PUT, getProfileByBusinessId(), updateProfile()

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (36): 7.1 Phase 1 - public surface (shipped), 7.3 Phase 3 - admin console, 7.4 Phase 4 - refactor the bridge away, 7.5 Phase 5 - hardening, 7. Roadmap, dynamic, GET, dynamic (+28 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (17): AdminOnboardingRoute(), metadata, generateStrongPassword(), OnboardingPage(), autoGenerateBanner(), handleSave(), runScrape(), ROUTING_MODES (+9 more)

### Community 14 - "Community 14"
Cohesion: 0.19
Nodes (10): dynamic, GET, dynamic, GET, bulkDownloadQrZip(), getBulkQrById(), getCustomCardDesign(), getPrintLayout() (+2 more)

### Community 15 - "Community 15"
Cohesion: 0.10
Nodes (21): dynamic, POST, dynamic, POST, dynamic, GET, dynamic, POST (+13 more)

### Community 16 - "Community 16"
Cohesion: 0.25
Nodes (7): ApiError, invalidateApiCache(), parse(), perform(), readCache(), request(), send()

### Community 17 - "Community 17"
Cohesion: 0.17
Nodes (13): AuthLayout(), DashboardLayout(), NotFound(), features, LandingPage(), steps, AdminSidebar(), initials() (+5 more)

### Community 18 - "Community 18"
Cohesion: 0.11
Nodes (13): AdminAccountsRoute(), metadata, AccountsPage(), exportCsv(), BIZ_FILTER_OPTIONS, EMPTY_FORM, ExpiryBadge(), generateRandomPassword() (+5 more)

### Community 19 - "Community 19"
Cohesion: 0.12
Nodes (17): dependencies, bcryptjs@^2.4.3, cheerio@^1.2.0, jszip@^3.10.2, lucide-react@^0.468.0, mongoose@^8.9.5, next@^15.1.6, openai@^4.82.0 (+9 more)

### Community 20 - "Community 20"
Cohesion: 0.25
Nodes (8): Agent skills, AGENTS.md - working rules for OutPresence, Commands, Domain docs, Guardrails, Issue tracker, Specialist skill ecosystem, Where things live

### Community 21 - "Community 21"
Cohesion: 0.26
Nodes (13): regenerateKeywords(), CATEGORY_BANNERS, decimalCidToGPage(), extractFromMapsHtml(), hexCidToGPage(), isInvalidTitle(), placeIdToGPage(), resolveRedirectChain() (+5 more)

### Community 22 - "Community 22"
Cohesion: 0.15
Nodes (10): AdminSettingsRoute(), metadata, PageHeader(), Toggle(), ASPECT_RATIOS, cleanMultiKeyText(), PROVIDER_META, PROVIDER_ORDER (+2 more)

### Community 23 - "Community 23"
Cohesion: 0.18
Nodes (13): react-dom@^19.0.0, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private (+5 more)

### Community 24 - "Community 24"
Cohesion: 0.25
Nodes (5): dynamic, GET, getPrintTemplates(), PRINT_SPECIFICATIONS, PrintService

### Community 25 - "Community 25"
Cohesion: 0.33
Nodes (6): Before you open a PR, Commits, Contributing, Reporting bugs, Things that must never break, Workflow

### Community 26 - "Community 26"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 27 - "Community 27"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 28 - "Community 28"
Cohesion: 0.47
Nodes (5): ADMIN_EMAIL, main(), PLANS, seedAdmin(), seedPlans()

### Community 29 - "Community 29"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. Clone and install, 3. Environment variables, 4. Seed the database, 5. Run it, 6. Project scripts, 7. Runtime folders, 8. Troubleshooting (+2 more)

### Community 30 - "Community 30"
Cohesion: 0.20
Nodes (10): 0. Reading order, 10. Definition of a finished task, 1. What OutPresence is, 2. Origin of the codebase, 3. Repository layout, 4. Data model, 6. The legacy controller layer (important), 8. Decisions already made (+2 more)

### Community 31 - "Community 31"
Cohesion: 0.50
Nodes (3): dynamic, POST, generateBusinessAiPrompt()

### Community 32 - "Community 32"
Cohesion: 0.50
Nodes (3): dynamic, POST, bakeStandArtworkHandler()

### Community 33 - "Community 33"
Cohesion: 0.50
Nodes (3): dynamic, POST, deleteGroup()

### Community 34 - "Community 34"
Cohesion: 0.50
Nodes (3): dynamic, PUT, renameGroup()

### Community 35 - "Community 35"
Cohesion: 0.22
Nodes (9): 1. One-process model, 2. Layers, 3. Request lifecycle, 4. Authentication and tenancy, 5. Data model, 7. The Express bridge (important, temporary), 8. Endpoint map, 9. Adding a feature (+1 more)

### Community 36 - "Community 36"
Cohesion: 0.25
Nodes (7): Anything you already ruled out, Build log, Environment, Expected, Request details, Steps to reproduce, What happened

### Community 37 - "Community 37"
Cohesion: 0.50
Nodes (3): dynamic, POST, syncExistingBusinesses()

### Community 38 - "Community 38"
Cohesion: 0.25
Nodes (8): Documentation, Environment variables, OutPresence, Project structure, Quick start, Scripts, What is next, What works today

### Community 40 - "Community 40"
Cohesion: 0.29
Nodes (7): 1. Cold start - fresh clone, brand new chat, 2. Resume - "continue exactly where it stopped", 3. Phase prompts, 4. Audit / "is this actually done?", 5. Rules the agent must never break, 6. If the agent looks lost, Qoder bootstrap prompts

### Community 41 - "Community 41"
Cohesion: 0.29
Nodes (6): Alternatives considered, Data touched, Definition of done, Problem, Proposed behaviour, Which part of the roadmap

### Community 42 - "Community 42"
Cohesion: 0.18
Nodes (10): sharp@^0.35.5, sharp, ICONS_DIR, PUB_DIR, SRC_PATH, bakeStandArtwork(), detectCardRegions(), loadImageBuffer() (+2 more)

### Community 43 - "Community 43"
Cohesion: 0.33
Nodes (5): Risk, Scope, Verification, What changed, Why

### Community 44 - "Community 44"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 45 - "Community 45"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSystemOverview()

### Community 46 - "Community 46"
Cohesion: 0.50
Nodes (3): dynamic, POST, scrapeGoogleProfileHandler()

### Community 47 - "Community 47"
Cohesion: 0.50
Nodes (3): compilerOptions, baseUrl, paths

### Community 48 - "Community 48"
Cohesion: 0.50
Nodes (3): dynamic, PUT, updateUserPassword()

### Community 49 - "Community 49"
Cohesion: 0.50
Nodes (3): dynamic, GET, getSubscription()

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 6`, `Community 13`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 51`, `Community 54`, `Community 23`?**
  _High betweenness centrality (0.282) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `expressRoute()` (e.g. with `7. The Express bridge (important, temporary)` and `8. Endpoint map`) actually correct?**
  _`expressRoute()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05137844611528822 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 1` to `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 9`, `Community 12`, `Community 13`, `Community 17`, `Community 18`, `Community 19`, `Community 22`, `Community 23`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10519480519480519 - nodes in this community are weakly interconnected._
- **Why does `expressRoute()` connect `Community 15` to `Community 0`, `Community 2`, `Community 5`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 14`, `Community 24`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 45`, `Community 46`, `Community 48`, `Community 49`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08880666049953746 - nodes in this community are weakly interconnected._