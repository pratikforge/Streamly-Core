# Graph Report - Streamly  (2026-12-10)

## Corpus Check
- 201 files · ~2,221,369 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 40 file(s) not represented in the graph (top: (none) 26, .css 9, .zip 2)

## Summary
- 1408 nodes · 2641 edges · 116 communities (85 shown, 31 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a480740b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- socialPublisher.ts
- workerPool
- react
- verify_clean_studio_webbridge.mjs
- Streamly — ARCHITECTURE.md
- icons.tsx
- FaceCentroidTracker
- stream-connector.js
- Streamly
- check/route.ts
- package.json
- Streamly — TECHSTACK.md
- zero_fake_invariant.test.tsx
- 01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety
- dashboard/page.tsx
- assets/index.ts
- store/index.ts
- TTSModerationDrawer.tsx
- viralityJudge.ts
- vitest
- Streamly Core
- [slug]/about/page.tsx
- app/layout.tsx
- 11. Traffic Management
- leaderboard/[creatorId]/page.tsx
- test-safety.js
- 27. Graceful Degradation
- next
- dependencies
- dependencies
- scripts
- compilerOptions
- safetyFilter.ts
- 3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK)
- spec/README.md
- index.js
- manifest.json
- Streamly Architecture, Scalability & Edge-Case Engineering Audit
- ffmpegClipper.ts
- assets/code/app.js
- Streamly Assets & Reference Codebase
- Streamly Cleanroom IP, Regulatory & Platform Compliance Audit
- public/code/app.js
- Streamly
- ThemeToggle
- Streamly — Mandatory Directives & External Reference Guidelines
- server.js
- vercel.json
- next.config.mjs
- ConnectionsSection.tsx
- ArrowRightIcon
- Streamly_demo/package.json
- SafetyFilter
- 02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety
- StreamConnector
- UniversalChatParser
- Implementation Plan & Work Breakdown
- streamConnectLogic.test.tsx
- sidebar.tsx
- components.json
- Milestones & Execution Tasks
- test_anti_slop_design.py
- clip/page.tsx
- highlightDetector.ts
- Layer 7: SRE, Telemetry, Observability & Operations
- Streamly AI Clipping & Video Repurposing Engine
- Streamly Key Moments Detection & Intelligent Clipping Algorithm
- Layer 6: Backend Design, Tactical DDD & Data Architecture
- Layer 6: Backend Design, Tactical DDD & Data Architecture
- Streamly Monochrome Obsidian Design System (`DESIGN.md`)
- rateLimiter.ts
- chatModerator.ts
- Streamly TDD Implementation Plan: Light Design System & AI Clipping Engine
- Streamly Enterprise Product Requirements Document (PRD)
- oauthBroadcastBridge.ts
- Streamly High-Level Design (HLD) & Distributed Architecture
- Streamly UI/UX Design System Brief & Visual Contracts
- devDependencies
- Streamly Comprehensive Light Redesign, Working AI Clipper & Simulated Social Publisher
- videoLayoutEngine.ts
- Streamly High-Level Design (HLD) & Distributed Architecture
- Streamly Enterprise Product Requirements Document (PRD)
- verify_webbridge.mjs
- Streamly UI/UX Design System Brief & Visual Contracts
- Streamly Scalable System Architecture, Clean Studio & Real Endpoints Plan
- 2. Milestones & Task Breakdown
- Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)
- Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)
- Streamly App Flow & State Map
- Streamly App Flow & State Map
- 3. 4-Tier TDD Testing Specifications
- 3. 4-Tier TDD Testing Specifications
- TippingPreviewSection.tsx
- highlight-clipper.js
- scripts
- tailwindcss
- build_pages.js

## God Nodes (most connected - your core abstractions)
1. `next` - 70 edges
2. `react` - 50 edges
3. `Streamly — ARCHITECTURE.md` - 37 edges
4. `DashboardPage()` - 33 edges
5. `ShieldCheckIcon()` - 31 edges
6. `formatINR()` - 31 edges
7. `ArrowRightIcon()` - 25 edges
8. `Streamly — TECHSTACK.md` - 24 edges
9. `CheckIcon()` - 23 edges
10. `ConnectionsSection()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Milestone 2: Navbar Component (`src/components/home/Navbar.tsx`)` --references--> `Home()`  [INFERRED]
  spec/final_homepage_implementation_plan.md → src/app/page.tsx
- `Tier 1: Space & Time Complexity Testing` --references--> `ClipperSection()`  [INFERRED]
  spec/implementation_plan.md → src/components/dashboard/ClipperSection.tsx
- `Tier 1: Space & Time Complexity Testing` --references--> `ClipperSection()`  [INFERRED]
  spec/STREAMLY_ENTERPRISE_SURGICAL_REFACTOR_PLAN.md → src/components/dashboard/ClipperSection.tsx
- `Tier 1: Space & Time Complexity Testing` --references--> `HighlightSection()`  [INFERRED]
  spec/implementation_plan.md → src/components/dashboard/HighlightSection.tsx
- `Tier 1: Space & Time Complexity Testing` --references--> `HighlightSection()`  [INFERRED]
  spec/STREAMLY_ENTERPRISE_SURGICAL_REFACTOR_PLAN.md → src/components/dashboard/HighlightSection.tsx

## Import Cycles
- None detected.

## Communities (116 total, 31 thin omitted)

### Community 0 - "socialPublisher.ts"
Cohesion: 0.12
Nodes (16): POST(), publisher, POST(), publisher, GET(), publisher, getPacificTimeDateKey(), isTokenExpired() (+8 more)

### Community 2 - "react"
Cohesion: 0.20
Nodes (13): react, OBSAlertOverlay(), GoalData, OBSGoalOverlay(), OBSRecentTipsTicker(), RecentTip, AlertsSectionProps, Hero() (+5 more)

### Community 3 - "verify_clean_studio_webbridge.mjs"
Cohesion: 0.83
Nodes (3): cmd(), main(), sleep()

### Community 4 - "Streamly — ARCHITECTURE.md"
Cohesion: 0.06
Nodes (35): 10. Socket.IO Scaling, 12. Viral Creator Scenario, 13. DDoS Scenario, 14. Database Failure, 15. Redis Failure, 16. Queue Failure, 17. Backpressure, 18. Security Architecture (+27 more)

### Community 5 - "icons.tsx"
Cohesion: 0.16
Nodes (21): Home(), CreatorTrust(), CtaBanner(), DashboardShowcase(), FeaturePillars(), InteractiveShowcase(), PricingSection(), WatchDemoModal() (+13 more)

### Community 7 - "stream-connector.js"
Cohesion: 0.10
Nodes (15): ALLOWED_EXTENSIONS, GET(), VodListItem, chatParser, { exec }, fs, highlightClipper, path (+7 more)

### Community 8 - "Streamly"
Cohesion: 0.50
Nodes (3): 1. Project Overview & Acceptance Criteria, 2. Technical Stack & Implementation Plan, Streamly

### Community 9 - "check/route.ts"
Cohesion: 0.06
Nodes (26): react-dom, zod, dynamic, GET(), PlatformConnectionStatus, PlatformCredentials, POST(), goalsDb (+18 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (24): description, qrcode, name, private, version, autoprefixer, canvas-confetti, clsx (+16 more)

### Community 16 - "Streamly — TECHSTACK.md"
Cohesion: 0.08
Nodes (25): 10. Payment Rules, 11. Realtime Rules, 12. Security Stack, 13. Traffic Control, 14. Failure Rules, 15. Observability, 16. Testing, 17. CI/CD (+17 more)

### Community 21 - "zero_fake_invariant.test.tsx"
Cohesion: 0.11
Nodes (19): GET(), liveLeaderboards, Supporter, ClipperSection(), ClipperSectionProps, FACECAM_POSITIONS, formatBytes(), LAYOUT_MODES (+11 more)

### Community 22 - "01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety"
Cohesion: 0.18
Nodes (7): 01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety, 1. Executive Summary & Existing Product Baseline, 2. Core Problem & Dual Technical Wedge, 3. Must-Have Functional Requirements, 4. Live Judge Evaluation Protocol & Tricky Test Vectors, 5. Stretch Goal (Bonus Requirement), 6. Lean Implementation Architecture & Verification Plan

### Community 23 - "dashboard/page.tsx"
Cohesion: 0.28
Nodes (17): DashboardPage(), TabId, QRPaymentModal(), QRPaymentModalProps, AlertsSection(), ModerationSection(), TippingPreviewSection(), BellIcon() (+9 more)

### Community 24 - "assets/index.ts"
Cohesion: 0.11
Nodes (18): AlertAnimationAsset, AssetDimensions, BaseAsset, BrandLogoAsset, CreatorAvatarAsset, PaymentProviderAsset, StreamlyAsset, ALERT_ANIMATIONS (+10 more)

### Community 25 - "store/index.ts"
Cohesion: 0.25
Nodes (9): zustand, StreamlyState, AlertNotification, CreatorProfile, Donation, DonationGoal, DonationStatus, SubscriptionPlan (+1 more)

### Community 26 - "TTSModerationDrawer.tsx"
Cohesion: 0.33
Nodes (9): sanitizeTextForDisplay(), ScorecardResult, TTSModerationDrawer(), EditIcon(), RotateCcwIcon(), TrashIcon(), VolumeMuteIcon(), JUDGE_TEST_VECTORS (+1 more)

### Community 27 - "viralityJudge.ts"
Cohesion: 0.40
Nodes (9): applyTemporalNMS(), calculateIoU(), CandidateMoment, extractAutoHook(), sanitizeTranscriptText(), score3ActVirality(), segmentDiscourseWindows(), TranscriptSegment (+1 more)

### Community 28 - "vitest"
Cohesion: 0.36
Nodes (4): vitest, contrastRatio(), hexToRgb(), relativeLuminance()

### Community 29 - "Streamly Core"
Cohesion: 0.29
Nodes (7): 🔒 Canonical Architecture Documents, 🛡️ Core Architectural Principles, ⚡ Hackathon Operating System & Pipeline, 📜 License, Locked Tech Stack, 🏗️ Production Architecture & Tech Stack, Streamly Core

### Community 30 - "[slug]/about/page.tsx"
Cohesion: 0.21
Nodes (15): CreatorAboutPage(), ContentGamesCard(), CreatorStats(), CreatorStatsProps, MySetupCard(), MySetupCardProps, WhatIDoCard(), WhatIDoCardProps (+7 more)

### Community 31 - "app/layout.tsx"
Cohesion: 0.29
Nodes (4): jetbrainsMono, metadata, michroma, spaceGrotesk

### Community 32 - "11. Traffic Management"
Cohesion: 0.40
Nodes (5): 11. Traffic Management, Layer 1: Cloudflare, Layer 2: ALB, Layer 3: Application, Layer 4: Queue

### Community 33 - "leaderboard/[creatorId]/page.tsx"
Cohesion: 0.60
Nodes (4): OBSLeaderboardOverlay(), Supporter, CrownIcon(), MedalIcon()

### Community 34 - "test-safety.js"
Cohesion: 0.40
Nodes (3): JUDGE_TEST_VECTORS, safetyFilter, STRESS_TEST_VECTORS

### Community 35 - "27. Graceful Degradation"
Cohesion: 0.50
Nodes (4): 27. Graceful Degradation, Tier 0 — Critical, Tier 1 — Important, Tier 2 — Degradable

### Community 36 - "next"
Cohesion: 0.13
Nodes (3): lucide-react, next, creatorsDb

### Community 37 - "dependencies"
Cohesion: 0.50
Nodes (4): dependencies, cors, express, qrcode

### Community 38 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, canvas-confetti, clsx, framer-motion, @google/genai, lucide-react, next, qrcode (+13 more)

### Community 39 - "scripts"
Cohesion: 0.50
Nodes (4): scripts, dev, start, test

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "safetyFilter.ts"
Cohesion: 0.13
Nodes (21): ABUSIVE_PATTERNS, detectAbusiveLanguage(), detectHarassment(), detectLinks(), detectPhoneNumber(), HARASSMENT_PATTERNS, LINK_PATTERNS, normalizeDonationText() (+13 more)

### Community 47 - "3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK)"
Cohesion: 0.15
Nodes (12): 1. Anthropic Cybersecurity Skills (`mukul975/Anthropic-Cybersecurity-Skills`), 1. HIERARCHY OF TRUTH, 2. Addy Osmani Agent Skills (`addyosmani/agent-skills`), 2. LOCKED PRODUCTION STACK, 3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK), 3. Graphify (`Graphify-Labs/graphify`), 4. Agency Agents (`msitarzewski/agency-agents`), 4. FINANCIAL & REALTIME INTEGRITY RULES (+4 more)

### Community 94 - "index.js"
Cohesion: 0.20
Nodes (7): BRAND_COLORS, DESIGN_TOKENS, ALERT_ANIMATIONS, ALL_ASSETS, BRAND_LOGOS, CREATOR_AVATARS, PAYMENT_PROVIDERS

### Community 95 - "manifest.json"
Cohesion: 0.20
Nodes (9): assets, categories, alert_animations, brand_logos, creator_avatars, payment_providers, description, name (+1 more)

### Community 99 - "Streamly Architecture, Scalability & Edge-Case Engineering Audit"
Cohesion: 0.04
Nodes (47): 1.1 Architecture Audit Scorecard, 1. BullMQ Queue Starvation:, 1. Executive Summary & Audit Scorecard, 2.1 The Queue & Resilience Dichotomy: SQS vs. BullMQ, 2.2 State Machine Disconnects & Race Conditions, 2.3 Layout Mode & Type Contract Discrepancies, 2.4 Word-Level Transcript Contract Discrepancies, 2.5 Micro-Trim Audio Glitch Bug (+39 more)

### Community 103 - "ffmpegClipper.ts"
Cohesion: 0.23
Nodes (14): GET(), POST(), AudioPeak, buildTempAssFile(), cutVideoClip(), detectAudioVolumePeaks(), detectLocalVodHighlights(), detectSceneChangeTimestamps() (+6 more)

### Community 109 - "Streamly Assets & Reference Codebase"
Cohesion: 0.29
Nodes (6): 1. Visual Assets Catalog, 2. Reference Code Implementation (`assets/code/`), 3. Programmatic Usage in Frontend / Next.js, 4. Verification & Integrity, Directory Structure, Streamly Assets & Reference Codebase

### Community 110 - "Streamly Cleanroom IP, Regulatory & Platform Compliance Audit"
Cohesion: 0.06
Nodes (32): 1.1 Statutory Framework & Legal Precedents, 1.2 The Cleanroom Contamination Flaw in Streamly, 1.3 Idea vs. Expression Filtration Breakdown, 1. Cleanroom Engineering Compliance & The Idea-Expression Dichotomy, 2.1 Critical Lanham Act Violations in `src/app/clip/page.tsx`, 2.2 Proprietary Feature Name Infringement: "Streamly Arc AI Copilot", 2.3 Right of Publicity & Misappropriation: Preset Nomenclature, 2.4 Contaminating Files in `analysis/opus_pro/` (+24 more)

### Community 118 - "Streamly"
Cohesion: 0.29
Nodes (6): 🔒 Canonical Architecture Documents, 🛡️ Core Architectural Principles, 📜 License, Locked Tech Stack, 🏗️ Production Architecture & Tech Stack, Streamly

### Community 121 - "ThemeToggle"
Cohesion: 0.21
Nodes (11): DeletionStatusPage(), DeletionStatusPageProps, CreatorLayout(), CreatorLayoutProps, Navbar(), NavbarProps, CheckCircleIcon(), MoonIcon() (+3 more)

### Community 124 - "Streamly — Mandatory Directives & External Reference Guidelines"
Cohesion: 0.50
Nodes (3): External Reference Repositories (Methodology & Review Only), Locked Stack Summary, Streamly — Mandatory Directives & External Reference Guidelines

### Community 127 - "server.js"
Cohesion: 0.09
Nodes (15): app, cors, creators, CREATORS_FILE, express, fs, highlightClipper, path (+7 more)

### Community 136 - "ConnectionsSection.tsx"
Cohesion: 0.22
Nodes (17): MySocialsCard(), MySocialsCardProps, ConnectionsSection(), ConnectionsSectionProps, getDefaultPlatforms(), SavedAccountConfig, IntegrationsBar(), ActivityIcon() (+9 more)

### Community 144 - "ArrowRightIcon"
Cohesion: 0.22
Nodes (16): AboutPage(), LoginPage(), NotFound(), StreamlyBrandLogo(), StreamlyBrandLogoProps, Footer(), Hero(), HeroProps (+8 more)

### Community 148 - "Streamly_demo/package.json"
Cohesion: 0.17
Nodes (11): cors, express, author, description, qrcode, keywords, license, main (+3 more)

### Community 151 - "02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety"
Cohesion: 0.40
Nodes (4): 02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety, 1. System Architecture Overview, 2. Milestone Breakdown & Parallel Workstreams, 3. Verification & Acceptance Criteria

### Community 157 - "Implementation Plan & Work Breakdown"
Cohesion: 0.20
Nodes (9): Implementation Plan & Work Breakdown, Milestone 1: Universal Chat & Event Log Ingestion Engine, Milestone 2: Stream Connector & VOD Ingestion Service, Milestone 3: Live API Endpoints & Server Wiring, Milestone 4: Creator Dashboard Integration (UI Panels), Milestone 5: End-to-End Verification with Random Inputs, Part 1: System for Creator to Connect to the Stream, Part 2: Handling Unseen Video & Chat Logs from Judges (+1 more)

### Community 158 - "streamConnectLogic.test.tsx"
Cohesion: 0.22
Nodes (7): GET(), GET(), POST(), verifyVideoSignature(), QueuedTask, WorkerContext, WorkerPoolConfig

### Community 159 - "sidebar.tsx"
Cohesion: 0.25
Nodes (16): framer-motion, Dashboard(), Logo(), LogoIcon(), SidebarDemo(), DesktopSidebar(), Links, MobileSidebar() (+8 more)

### Community 161 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 162 - "Milestones & Execution Tasks"
Cohesion: 0.11
Nodes (18): Designated Skills Attribution (Rule 27), Mandatory Plan Guardrails Block (Rule 31), Milestone 10: Call-To-Action Banner & Footer (`src/components/home/CtaBanner.tsx`, `src/components/home/Footer.tsx`), Milestone 11: Main Page Assembly (`src/app/page.tsx`) & Watch Demo Modal, Milestone 12: Verification & Smoke Testing, Milestone 1: Layout & Color Tokens (`src/app/globals.css`, `tailwind.config.ts`), Milestone 2: Navbar Component (`src/components/home/Navbar.tsx`), Milestone 3: Hero Section & 3D Glass Prism Visual (`src/components/home/Hero.tsx`) (+10 more)

### Community 164 - "test_anti_slop_design.py"
Cohesion: 0.15
Nodes (4): test_type1_slop_scanner_performance(), test_type2_production_frontend_is_slop_free(), test_type3_anti_slop_rules_completeness(), test_type4_security_no_regex_injection()

### Community 168 - "clip/page.tsx"
Cohesion: 0.20
Nodes (18): ClipData, ClipStudioContent(), ClipStudioPage(), formatSeconds(), SAMPLE_SUBTITLE_TOKENS, KineticSubtitlePreview(), KineticSubtitlePreviewProps, CaptionOptions (+10 more)

### Community 174 - "highlightDetector.ts"
Cohesion: 0.08
Nodes (34): @google/genai, parseGeminiJson(), POST(), POST(), addIntermediateItem(), detectHypeMoments(), detectHypeMomentsFromYouTube(), formatSecondsToTime() (+26 more)

### Community 183 - "Layer 7: SRE, Telemetry, Observability & Operations"
Cohesion: 0.25
Nodes (7): 1. SRE Service Level Objectives (SLOs) & Error Budgets, 2. Multi-Burn-Rate Prometheus Alerting Rules, 3. Distributed Tracing & W3C Trace Context Specification, 4. 3-Tier Health Check Endpoints, 5. Deployment Topology, Zero-Downtime Rollouts & FinOps, Context & Authority, Layer 7: SRE, Telemetry, Observability & Operations

### Community 191 - "Streamly AI Clipping & Video Repurposing Engine"
Cohesion: 0.11
Nodes (18): 1.1 Core Engine Subsystems, 1. Executive Architecture Overview, 2.1 The 4 Re-Framing Layout Modes, 2.2 Re-Framing Mathematical Specifications, 2. Dynamic 16:9 to 9:16 Vertical Aspect Ratio Re-Framing Engine, 3.1 Platform Capabilities & Metadata Limits Matrix, 3.2 The Instagram Direct Posting Workflow (Meta Graph API), 3.3 The OAuth Connection Bridge (`BroadcastChannel`) (+10 more)

### Community 197 - "Streamly Key Moments Detection & Intelligent Clipping Algorithm"
Cohesion: 0.11
Nodes (18): 1. Algorithmic Overview & 5-Phase Pipeline, 2.1 Word-Level Transcript Data Contract, 2.2 Words-Per-Minute (WPM) & Acoustic Peaks, 2. Phase 1: Multimodal Signal Extraction & Acoustic Prosody, 3.1 Cosine Similarity & Depth Score Algorithm, 3. Phase 2: Semantic Boundary Generation via Topic Embeddings, 4. Phase 3: Candidate Window Formulation, 5.1 The 3-Act Short-Form Virality Framework (+10 more)

### Community 206 - "Layer 6: Backend Design, Tactical DDD & Data Architecture"
Cohesion: 0.29
Nodes (6): 1. Tactical Domain-Driven Design (DDD) Bounded Contexts, 2. PostgreSQL Physical Schema & DDL Contracts, 3. Database Connection Pool Physics & Concurrency Bounds, 4. Zero-Fake Policy & RFC 7807 Error Handling Standard, Context & Authority, Layer 6: Backend Design, Tactical DDD & Data Architecture

### Community 208 - "Layer 6: Backend Design, Tactical DDD & Data Architecture"
Cohesion: 0.29
Nodes (6): 1. Tactical Domain-Driven Design (DDD) Bounded Contexts, 2. PostgreSQL Physical Schema & DDL Contracts, 3. Database Connection Pool Physics & Concurrency Bounds, 4. Zero-Fake Policy & RFC 7807 Error Handling Standard, Context & Authority, Layer 6: Backend Design, Tactical DDD & Data Architecture

### Community 224 - "Streamly Monochrome Obsidian Design System (`DESIGN.md`)"
Cohesion: 0.14
Nodes (12): 1. Core Visual DNA & Design Philosophy, 2. 3-Tier Monochrome Primitive & Semantic Tokens, 3. Typography Scale & Hierarchy, 4. Structured Elevation & Hairline Tokens, 5. Authoritative Component Contracts, 6. Iconography & Brand Mark Contract, Dark Default (Obsidian), Light Mode (Pure-White) (+4 more)

### Community 226 - "rateLimiter.ts"
Cohesion: 0.12
Nodes (18): RFC-1918, GET(), POST(), RFC-7807, ALLOWED_DOMAINS, isRestrictedIp(), POST(), checkFfmpegAvailable() (+10 more)

### Community 235 - "chatModerator.ts"
Cohesion: 0.05
Nodes (61): 2. Security & STRIDE Threat Boundaries, GET(), moderationRateLimiter, PATCH(), PatchLogActionSchema, PatchModerationSchema, PatchPolicySchema, POST() (+53 more)

### Community 238 - "Streamly TDD Implementation Plan: Light Design System & AI Clipping Engine"
Cohesion: 0.33
Nodes (5): 1. Safety Guardrails & Operational Invariants, 2. Graphify Codebase Navigation & Knowledge Update, 3. Milestone Execution Sequence, Fortified Post-Adversarial Architecture & Scalable Execution Blueprint, Streamly TDD Implementation Plan: Light Design System & AI Clipping Engine

### Community 242 - "Streamly Enterprise Product Requirements Document (PRD)"
Cohesion: 0.33
Nodes (5): 1. Executive Product Vision & Core Invariants, 2. User Personas & Core Journeys, 3. Functional Requirements & Feature Matrix, 4. Non-Functional Requirements (NFRs) & Service Level Objectives, Streamly Enterprise Product Requirements Document (PRD)

### Community 245 - "Streamly High-Level Design (HLD) & Distributed Architecture"
Cohesion: 0.33
Nodes (5): 1. Macro Distributed Architecture, 2. Quantitative Capacity Estimation & Back-of-the-Envelope Math, 3. Ingress, Load Balancing & Traffic Resilience, 4. Single Point of Failure (SPOF) Invariant & Audit, Streamly High-Level Design (HLD) & Distributed Architecture

### Community 246 - "Streamly UI/UX Design System Brief & Visual Contracts"
Cohesion: 0.33
Nodes (5): 1. Design DNA & Anti-Generic AI Invariants, 2. Canonical Design Tokens (Dual-Theme System), 3. Typography & Iconography Scale System, 4. Accessibility & Touch Targets (WCAG 2.2 AA), Streamly UI/UX Design System Brief & Visual Contracts

### Community 247 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, autoprefixer, happy-dom, postcss, tailwindcss, @types/canvas-confetti, @types/node, @types/react (+3 more)

### Community 248 - "Streamly Comprehensive Light Redesign, Working AI Clipper & Simulated Social Publisher"
Cohesion: 0.29
Nodes (6): 1. Safety Guardrails & Non-Negotiable Operational Invariants, 2. Graphify Codebase Navigation & Target Mapping, 3. Milestone Execution Sequence, 4. Fortified 4-Tier Test Harness Matrix, Hybrid YAML TDD Implementation & Scalable Verification Plan, Streamly Comprehensive Light Redesign, Working AI Clipper & Simulated Social Publisher

### Community 249 - "videoLayoutEngine.ts"
Cohesion: 0.23
Nodes (15): CutClipResult, DetectedHighlight, ClipOptions, ClipResult, calculateCropArea(), CalculateCropOptions, calculateFacecamCrop(), clampEven() (+7 more)

### Community 250 - "Streamly High-Level Design (HLD) & Distributed Architecture"
Cohesion: 0.33
Nodes (5): 1. Macro Distributed Architecture, 2. Quantitative Capacity Estimation & Back-of-the-Envelope Math, 3. Ingress, Load Balancing & Traffic Resilience, 4. Single Point of Failure (SPOF) Invariant & Audit, Streamly High-Level Design (HLD) & Distributed Architecture

### Community 253 - "Streamly Enterprise Product Requirements Document (PRD)"
Cohesion: 0.33
Nodes (5): 1. Executive Product Vision & Core Invariants, 2. User Personas & Core Journeys, 3. Functional Requirements & Feature Matrix, 4. Non-Functional Requirements (NFRs) & Service Level Objectives, Streamly Enterprise Product Requirements Document (PRD)

### Community 254 - "verify_webbridge.mjs"
Cohesion: 0.83
Nodes (3): cmd(), run(), sleep()

### Community 256 - "Streamly UI/UX Design System Brief & Visual Contracts"
Cohesion: 0.33
Nodes (5): 1. Design DNA & Anti-Generic AI Invariants, 2. Canonical Design Tokens (Dual-Theme System), 3. Typography & Iconography Scale System, 4. Accessibility & Touch Targets (WCAG 2.2 AA), Streamly UI/UX Design System Brief & Visual Contracts

### Community 257 - "Streamly Scalable System Architecture, Clean Studio & Real Endpoints Plan"
Cohesion: 0.40
Nodes (4): 1. System Design Specification Routing & Architecture Alignment, 2. Fortified Milestone Execution Trajectory, 3. TDD 4-Tier Verification Playbook, Streamly Scalable System Architecture, Clean Studio & Real Endpoints Plan

### Community 259 - "2. Milestones & Task Breakdown"
Cohesion: 0.25
Nodes (7): 03. Implementation Plan: Backend TTS Donation Safety & AI Stream Highlight Clipper, 1. Architecture & Component Blueprint, 2. Milestones & Task Breakdown, Milestone 1: TTS Donation Safety & Sanitisation Engine (`Streamly_demo/safety-filter.js`), Milestone 2: AI Stream Highlights & FFmpeg Clipper Engine (`Streamly_demo/highlight-clipper.js`), Milestone 3: Server Integration & API Contracts (`Streamly_demo/server.js`), Milestone 4: Smoke Verification & Graphify Update

### Community 266 - "Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)"
Cohesion: 0.40
Nodes (4): 1. Production Technology Stack, 2. Multi-Language High-Performance Migration Evaluation, 3. Architecture Decision Records (ADRs), Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)

### Community 267 - "Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)"
Cohesion: 0.40
Nodes (4): 1. Production Technology Stack, 2. Multi-Language High-Performance Migration Evaluation, 3. Architecture Decision Records (ADRs), Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)

### Community 268 - "Streamly App Flow & State Map"
Cohesion: 0.50
Nodes (3): 1. Route Navigation Architecture, 2. The 6 Mandatory UI States Matrix, Streamly App Flow & State Map

### Community 269 - "Streamly App Flow & State Map"
Cohesion: 0.50
Nodes (3): 1. Route Navigation Architecture, 2. The 6 Mandatory UI States Matrix, Streamly App Flow & State Map

### Community 271 - "3. 4-Tier TDD Testing Specifications"
Cohesion: 0.20
Nodes (9): 1. Architectural Mandates & Non-Negotiable Invariants, 2. Refactor Milestones & Execution Workflows, 3. 4-Tier TDD Testing Specifications, Executive Context, Streamly Enterprise Surgical Refactor Plan: Zero-Fake Invariant & Clean Architecture, Tier 1: Space & Time Complexity Testing, Tier 2: Functional Logic Testing, Tier 3: UI & Integration Testing (+1 more)

### Community 273 - "3. 4-Tier TDD Testing Specifications"
Cohesion: 0.20
Nodes (9): 1. Architectural Mandates & Non-Negotiable Invariants, 2. Refactor Milestones & Execution Workflows, 3. 4-Tier TDD Testing Specifications, Executive Context, Streamly Enterprise Surgical Refactor Plan: Zero-Fake Invariant & Clean Architecture, Tier 1: Space & Time Complexity Testing, Tier 2: Functional Logic Testing, Tier 3: UI & Integration Testing (+1 more)

### Community 274 - "TippingPreviewSection.tsx"
Cohesion: 0.12
Nodes (31): CreatorPage(), QRPaymentModal, TransactionPreviewData, AboutBioCard(), AboutBioCardProps, CreatorHero(), CreatorHeroProps, FundingGoal() (+23 more)

### Community 279 - "highlight-clipper.js"
Cohesion: 0.13
Nodes (8): { exec }, fs, HighlightClipper, path, fs, highlightClipper, path, sampleEvents

### Community 280 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 299 - "build_pages.js"
Cohesion: 0.20
Nodes (9): dashboardHtml, dashboardHtmlPath, EXTRACTED, fs, landingHtml, landingHtmlPath, path, PUBLIC (+1 more)

## Knowledge Gaps
- **603 isolated node(s):** `fs`, `path`, `ROOT`, `EXTRACTED`, `PUBLIC` (+598 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 747 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `socialPublisher.ts`, `react`, `icons.tsx`, `stream-connector.js`, `ConnectionsSection.tsx`, `check/route.ts`, `package.json`, `ArrowRightIcon`, `TippingPreviewSection.tsx`, `zero_fake_invariant.test.tsx`, `dashboard/page.tsx`, `[slug]/about/page.tsx`, `streamConnectLogic.test.tsx`, `app/layout.tsx`, `leaderboard/[creatorId]/page.tsx`, `sidebar.tsx`, `clip/page.tsx`, `highlightDetector.ts`, `rateLimiter.ts`, `ffmpegClipper.ts`, `chatModerator.ts`, `ThemeToggle`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `DashboardPage()` (e.g. with `BellIcon()` and `DollarSignIcon()`) actually correct?**
  _`DashboardPage()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **What connects `fs`, `path`, `ROOT` to the rest of the system?**
  _603 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `socialPublisher.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `leaderboard/[creatorId]/page.tsx`, `next`, `icons.tsx`, `clip/page.tsx`, `ConnectionsSection.tsx`, `check/route.ts`, `chatModerator.ts`, `package.json`, `ArrowRightIcon`, `TippingPreviewSection.tsx`, `zero_fake_invariant.test.tsx`, `dashboard/page.tsx`, `ThemeToggle`, `TTSModerationDrawer.tsx`, `vitest`, `[slug]/about/page.tsx`, `sidebar.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `ShieldCheckIcon()` (e.g. with `AboutPage()` and `DashboardPage()`) actually correct?**
  _`ShieldCheckIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Streamly — ARCHITECTURE.md` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._