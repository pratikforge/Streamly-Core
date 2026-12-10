# Graph Report - Streamly  (2026-12-10)

## Corpus Check
- 172 files · ~608,732 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .css 3, .example 1)

## Summary
- 1235 nodes · 2509 edges · 100 communities (73 shown, 27 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 75 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad2e2fe1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- socialPublisher.ts
- workerPool
- ZapIcon
- react
- Streamly — ARCHITECTURE.md
- icons.tsx
- socialConnectionStore.ts
- verify_clean_studio_webbridge.mjs
- Streamly
- overlay.ts
- package.json
- Streamly — TECHSTACK.md
- zero_fake_invariant.test.tsx
- 01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety
- leaderboard/[creatorId]/page.tsx
- social/publish/route.ts
- ClipperSection.tsx
- creatorProfiles.ts
- analyze/route.ts
- viralityJudge.ts
- Streamly Monochrome Obsidian Design System (`DESIGN.md`)
- [slug]/about/page.tsx
- app/layout.tsx
- XIcon
- README.md
- channel/route.ts
- 11. Traffic Management
- dependencies
- 27. Graceful Degradation
- compilerOptions
- TTSModerationDrawer.tsx
- 3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK)
- spec/README.md
- Streamly Architecture, Scalability & Edge-Case Engineering Audit
- ffmpegClipper.ts
- Streamly Cleanroom IP, Regulatory & Platform Compliance Audit
- Streamly
- Streamly — Mandatory Directives & External Reference Guidelines
- vercel.json
- next.config.mjs
- ConnectionsSection.tsx
- next
- 02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety
- Implementation Plan & Work Breakdown
- components.json
- Milestones & Execution Tasks
- subtitleEngine.ts
- highlightDetector.ts
- Layer 7: SRE, Telemetry, Observability & Operations
- Streamly AI Clipping & Video Repurposing Engine
- Streamly Key Moments Detection & Intelligent Clipping Algorithm
- Layer 6: Backend Design, Tactical DDD & Data Architecture
- Layer 6: Backend Design, Tactical DDD & Data Architecture
- Streamly
- rateLimiter.ts
- chatModerator.ts
- Streamly TDD Implementation Plan: Light Design System & AI Clipping Engine
- Streamly Enterprise Product Requirements Document (PRD)
- oauthBroadcastBridge.ts
- Streamly High-Level Design (HLD) & Distributed Architecture
- Streamly UI/UX Design System Brief & Visual Contracts
- devDependencies
- Streamly Comprehensive Light Redesign, Working AI Clipper & Simulated Social Publisher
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
- dashboard/page.tsx
- scripts
- tailwindcss

## God Nodes (most connected - your core abstractions)
1. `next` - 65 edges
2. `react` - 40 edges
3. `Streamly — ARCHITECTURE.md` - 37 edges
4. `DashboardPage()` - 34 edges
5. `ShieldCheckIcon()` - 31 edges
6. `formatINR()` - 27 edges
7. `ArrowRightIcon()` - 25 edges
8. `Streamly — TECHSTACK.md` - 24 edges
9. `CheckIcon()` - 23 edges
10. `StreamlyBrandLogo()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Milestone 2: Navbar Component (`src/components/home/Navbar.tsx`)` --references--> `Home()`  [INFERRED]
  spec/final_homepage_implementation_plan.md → src/app/page.tsx
- `2. Security & STRIDE Threat Boundaries` --references--> `UploadedVodItem`  [INFERRED]
  spec/CAADP_MASTER_REDESIGN_AND_CORE_ENGINES_PLAN.md → src/types/caadpContracts.ts
- `2. Security & STRIDE Threat Boundaries` --references--> `ClipExportRequest`  [INFERRED]
  spec/CAADP_MASTER_REDESIGN_AND_CORE_ENGINES_PLAN.md → src/types/caadpContracts.ts
- `Tier 1: Space & Time Complexity Testing` --references--> `ClipperSection()`  [INFERRED]
  spec/implementation_plan.md → src/components/dashboard/ClipperSection.tsx
- `Tier 1: Space & Time Complexity Testing` --references--> `ClipperSection()`  [INFERRED]
  spec/STREAMLY_ENTERPRISE_SURGICAL_REFACTOR_PLAN.md → src/components/dashboard/ClipperSection.tsx

## Import Cycles
- None detected.

## Communities (100 total, 27 thin omitted)

### Community 0 - "socialPublisher.ts"
Cohesion: 0.14
Nodes (11): POST(), publisher, getPacificTimeDateKey(), isTokenExpired(), MetaSignedRequestPayload, parseMetaSignedRequest(), PublishPayload, PublishResult (+3 more)

### Community 1 - "workerPool"
Cohesion: 0.17
Nodes (6): GET(), GET(), QueuedTask, WorkerContext, workerPool, WorkerPoolConfig

### Community 2 - "ZapIcon"
Cohesion: 0.67
Nodes (3): OBSRecentTipsTicker(), RecentTip, ZapIcon()

### Community 3 - "react"
Cohesion: 0.15
Nodes (17): react, ClipData, ClipStudioContent(), ClipStudioPage(), formatSeconds(), SAMPLE_SUBTITLE_TOKENS, CreatorLayout(), CreatorLayoutProps (+9 more)

### Community 4 - "Streamly — ARCHITECTURE.md"
Cohesion: 0.06
Nodes (35): 10. Socket.IO Scaling, 12. Viral Creator Scenario, 13. DDoS Scenario, 14. Database Failure, 15. Redis Failure, 16. Queue Failure, 17. Backpressure, 18. Security Architecture (+27 more)

### Community 5 - "icons.tsx"
Cohesion: 0.19
Nodes (18): OBSAlertOverlay(), DashboardShowcase(), FeaturePillars(), InteractiveShowcase(), ArrowUpRightIcon(), AwardIcon(), BarChartIcon(), ChevronLeftIcon() (+10 more)

### Community 6 - "socialConnectionStore.ts"
Cohesion: 0.16
Nodes (20): GET(), PlatformConnectionStatus, PlatformCredentials, POST(), StudioConnectedAccount, StudioPlatformKey, buildYouTubeVideoId(), connectCreatorPlatform() (+12 more)

### Community 7 - "verify_clean_studio_webbridge.mjs"
Cohesion: 0.83
Nodes (3): cmd(), main(), sleep()

### Community 8 - "Streamly"
Cohesion: 0.50
Nodes (3): 1. Project Overview & Acceptance Criteria, 2. Technical Stack & Implementation Plan, Streamly

### Community 9 - "overlay.ts"
Cohesion: 0.06
Nodes (21): zod, dynamic, goalsDb, processedEventIds, AlertListener, RealtimeEventManager, realtimeHub, Goal (+13 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): description, name, private, version, autoprefixer, canvas-confetti, clsx, happy-dom (+17 more)

### Community 16 - "Streamly — TECHSTACK.md"
Cohesion: 0.08
Nodes (25): 10. Payment Rules, 11. Realtime Rules, 12. Security Stack, 13. Traffic Control, 14. Failure Rules, 15. Observability, 16. Testing, 17. CI/CD (+17 more)

### Community 21 - "zero_fake_invariant.test.tsx"
Cohesion: 0.15
Nodes (9): react-dom, vitest, liveLeaderboards, Supporter, contrastRatio(), hexToRgb(), relativeLuminance(), mockClip (+1 more)

### Community 22 - "01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety"
Cohesion: 0.25
Nodes (7): 01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety, 1. Executive Summary & Existing Product Baseline, 2. Core Problem & Dual Technical Wedge, 3. Must-Have Functional Requirements, 4. Live Judge Evaluation Protocol & Tricky Test Vectors, 5. Stretch Goal (Bonus Requirement), 6. Lean Implementation Architecture & Verification Plan

### Community 23 - "leaderboard/[creatorId]/page.tsx"
Cohesion: 0.33
Nodes (8): OBSLeaderboardOverlay(), Supporter, PricingSection(), CrownIcon(), LayersIcon(), MedalIcon(), StarIcon(), TrophyIcon()

### Community 24 - "social/publish/route.ts"
Cohesion: 0.32
Nodes (12): extractBearerToken(), GET(), POST(), GET(), extractBearerToken(), GET(), POST(), YouTubePublishSchema (+4 more)

### Community 25 - "ClipperSection.tsx"
Cohesion: 0.09
Nodes (28): ClipperSectionProps, CutClipResult, DetectedHighlight, FACECAM_POSITIONS, formatBytes(), LAYOUT_MODES, VodItem, HighlightSectionProps (+20 more)

### Community 26 - "creatorProfiles.ts"
Cohesion: 0.20
Nodes (11): DEFAULT_STUDIO_CREATOR, STUDIO_CREATOR_PROFILES, StudioCreatorProfile, StreamlyState, AlertNotification, CreatorProfile, Donation, DonationGoal (+3 more)

### Community 27 - "analyze/route.ts"
Cohesion: 0.24
Nodes (10): parseGeminiJson(), POST(), POST(), GET(), POST(), buildTempAssFile(), cutVideoClip(), detectHypeMoments() (+2 more)

### Community 28 - "viralityJudge.ts"
Cohesion: 0.40
Nodes (9): applyTemporalNMS(), calculateIoU(), CandidateMoment, extractAutoHook(), sanitizeTranscriptText(), score3ActVirality(), segmentDiscourseWindows(), TranscriptSegment (+1 more)

### Community 29 - "Streamly Monochrome Obsidian Design System (`DESIGN.md`)"
Cohesion: 0.22
Nodes (9): 1. Core Visual DNA & Design Philosophy, 2. 3-Tier Monochrome Primitive & Semantic Tokens, 3. Typography Scale & Hierarchy, 4. Structured Elevation & Hairline Tokens, 5. Authoritative Component Contracts, 6. Iconography & Brand Mark Contract, Dark Default (Obsidian), Light Mode (Pure-White) (+1 more)

### Community 30 - "[slug]/about/page.tsx"
Cohesion: 0.19
Nodes (16): CreatorAboutPage(), AboutBioCard(), AboutBioCardProps, ContentGamesCard(), CreatorStats(), CreatorStatsProps, MySetupCard(), MySetupCardProps (+8 more)

### Community 31 - "app/layout.tsx"
Cohesion: 0.29
Nodes (4): jetbrainsMono, metadata, michroma, spaceGrotesk

### Community 32 - "XIcon"
Cohesion: 0.36
Nodes (6): DeletionStatusPage(), DeletionStatusPageProps, WatchDemoModal(), WatchDemoModalProps, CheckCircleIcon(), XIcon()

### Community 35 - "README.md"
Cohesion: 0.33
Nodes (3): 1. Master Plan Contract, 3. Deterministic Rollback Procedure, CAADP v3 Master Plan: Monochrome Obsidian Redesign & Core Engines

### Community 36 - "channel/route.ts"
Cohesion: 0.43
Nodes (6): ALLOWED_YT_HOSTS, extractYouTubeVideoId(), GET(), getStudioProfileBySlug(), listPublishedClips(), sharedSocialPublisher

### Community 37 - "11. Traffic Management"
Cohesion: 0.40
Nodes (5): 11. Traffic Management, Layer 1: Cloudflare, Layer 2: ALB, Layer 3: Application, Layer 4: Queue

### Community 38 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, canvas-confetti, clsx, framer-motion, @google/genai, lucide-react, next, qrcode (+13 more)

### Community 39 - "27. Graceful Degradation"
Cohesion: 0.50
Nodes (4): 27. Graceful Degradation, Tier 0 — Critical, Tier 1 — Important, Tier 2 — Degradable

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "TTSModerationDrawer.tsx"
Cohesion: 0.10
Nodes (31): zustand, sanitizeTextForDisplay(), ScorecardResult, TTSModerationDrawer(), AlertTriangleIcon(), EditIcon(), RotateCcwIcon(), VolumeMuteIcon() (+23 more)

### Community 47 - "3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK)"
Cohesion: 0.15
Nodes (12): 1. Anthropic Cybersecurity Skills (`mukul975/Anthropic-Cybersecurity-Skills`), 1. HIERARCHY OF TRUTH, 2. Addy Osmani Agent Skills (`addyosmani/agent-skills`), 2. LOCKED PRODUCTION STACK, 3. EXTERNAL ENGINEERING REFERENCES (ADOPT METHODOLOGY, NOT STACK), 3. Graphify (`Graphify-Labs/graphify`), 4. Agency Agents (`msitarzewski/agency-agents`), 4. FINANCIAL & REALTIME INTEGRITY RULES (+4 more)

### Community 99 - "Streamly Architecture, Scalability & Edge-Case Engineering Audit"
Cohesion: 0.04
Nodes (47): 1.1 Architecture Audit Scorecard, 1. BullMQ Queue Starvation:, 1. Executive Summary & Audit Scorecard, 2.1 The Queue & Resilience Dichotomy: SQS vs. BullMQ, 2.2 State Machine Disconnects & Race Conditions, 2.3 Layout Mode & Type Contract Discrepancies, 2.4 Word-Level Transcript Contract Discrepancies, 2.5 Micro-Trim Audio Glitch Bug (+39 more)

### Community 103 - "ffmpegClipper.ts"
Cohesion: 0.17
Nodes (14): POST(), verifyVideoSignature(), ALLOWED_EXTENSIONS, GET(), VodListItem, AudioPeak, detectAudioVolumePeaks(), detectLocalVodHighlights() (+6 more)

### Community 110 - "Streamly Cleanroom IP, Regulatory & Platform Compliance Audit"
Cohesion: 0.06
Nodes (32): 1.1 Statutory Framework & Legal Precedents, 1.2 The Cleanroom Contamination Flaw in Streamly, 1.3 Idea vs. Expression Filtration Breakdown, 1. Cleanroom Engineering Compliance & The Idea-Expression Dichotomy, 2.1 Critical Lanham Act Violations in `src/app/clip/page.tsx`, 2.2 Proprietary Feature Name Infringement: "Streamly Arc AI Copilot", 2.3 Right of Publicity & Misappropriation: Preset Nomenclature, 2.4 Contaminating Files in `analysis/opus_pro/` (+24 more)

### Community 118 - "Streamly"
Cohesion: 0.29
Nodes (6): 🔒 Canonical Architecture Documents, 🛡️ Core Architectural Principles, 📜 License, Locked Tech Stack, 🏗️ Production Architecture & Tech Stack, Streamly

### Community 124 - "Streamly — Mandatory Directives & External Reference Guidelines"
Cohesion: 0.50
Nodes (3): External Reference Repositories (Methodology & Review Only), Locked Stack Summary, Streamly — Mandatory Directives & External Reference Guidelines

### Community 136 - "ConnectionsSection.tsx"
Cohesion: 0.26
Nodes (14): MySocialsCard(), MySocialsCardProps, ConnectionsSection(), ConnectionsSectionProps, getDefaultPlatforms(), SavedAccountConfig, IntegrationsBar(), ActivityIcon() (+6 more)

### Community 144 - "next"
Cohesion: 0.21
Nodes (16): next, AboutPage(), NotFound(), Home(), StreamlyBrandLogo(), StreamlyBrandLogoProps, CreatorTrust(), CtaBanner() (+8 more)

### Community 151 - "02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety"
Cohesion: 0.40
Nodes (4): 02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety, 1. System Architecture Overview, 2. Milestone Breakdown & Parallel Workstreams, 3. Verification & Acceptance Criteria

### Community 157 - "Implementation Plan & Work Breakdown"
Cohesion: 0.20
Nodes (9): Implementation Plan & Work Breakdown, Milestone 1: Universal Chat & Event Log Ingestion Engine, Milestone 2: Stream Connector & VOD Ingestion Service, Milestone 3: Live API Endpoints & Server Wiring, Milestone 4: Creator Dashboard Integration (UI Panels), Milestone 5: End-to-End Verification with Random Inputs, Part 1: System for Creator to Connect to the Stream, Part 2: Handling Unseen Video & Chat Logs from Judges (+1 more)

### Community 161 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 162 - "Milestones & Execution Tasks"
Cohesion: 0.11
Nodes (17): Designated Skills Attribution (Rule 27), Mandatory Plan Guardrails Block (Rule 31), Milestone 10: Call-To-Action Banner & Footer (`src/components/home/CtaBanner.tsx`, `src/components/home/Footer.tsx`), Milestone 11: Main Page Assembly (`src/app/page.tsx`) & Watch Demo Modal, Milestone 12: Verification & Smoke Testing, Milestone 1: Layout & Color Tokens (`src/app/globals.css`, `tailwind.config.ts`), Milestone 2: Navbar Component (`src/components/home/Navbar.tsx`), Milestone 3: Hero Section & 3D Glass Prism Visual (`src/components/home/Hero.tsx`) (+9 more)

### Community 168 - "subtitleEngine.ts"
Cohesion: 0.28
Nodes (13): KineticSubtitlePreview(), KineticSubtitlePreviewProps, CaptionOptions, formatAssTimestamp(), generateAssScript(), getActiveWordAtTime(), getPresetConfig(), parseWhisperXTokens() (+5 more)

### Community 174 - "highlightDetector.ts"
Cohesion: 0.10
Nodes (27): addIntermediateItem(), detectHypeMomentsFromYouTube(), HypeHighlight, IntermediateChat, IntermediateDonation, isIsoDateTimeString(), normalizeIntermediateChats(), normalizeIntermediateDonations() (+19 more)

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

### Community 224 - "Streamly"
Cohesion: 0.18
Nodes (11): 9:16 Vertical Highlight Pipeline, Architecture & Flows, Configuration, Core Capabilities, Key Routes & Docs, License, Platform Overview, Quick Start (+3 more)

### Community 226 - "rateLimiter.ts"
Cohesion: 0.12
Nodes (18): RFC-1918, GET(), POST(), RFC-7807, ALLOWED_DOMAINS, isRestrictedIp(), POST(), checkFfmpegAvailable() (+10 more)

### Community 235 - "chatModerator.ts"
Cohesion: 0.05
Nodes (66): @google/genai, 2. Security & STRIDE Threat Boundaries, GET(), moderationRateLimiter, PATCH(), PatchLogActionSchema, PatchModerationSchema, PatchPolicySchema (+58 more)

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
Cohesion: 0.22
Nodes (8): 1. Architectural Mandates & Non-Negotiable Invariants, 2. Refactor Milestones & Execution Workflows, 3. 4-Tier TDD Testing Specifications, Executive Context, Streamly Enterprise Surgical Refactor Plan: Zero-Fake Invariant & Clean Architecture, Tier 2: Functional Logic Testing, Tier 3: UI & Integration Testing, Tier 4: QA & Security STRIDE Threat Modeling

### Community 273 - "3. 4-Tier TDD Testing Specifications"
Cohesion: 0.22
Nodes (8): 1. Architectural Mandates & Non-Negotiable Invariants, 2. Refactor Milestones & Execution Workflows, 3. 4-Tier TDD Testing Specifications, Executive Context, Streamly Enterprise Surgical Refactor Plan: Zero-Fake Invariant & Clean Architecture, Tier 2: Functional Logic Testing, Tier 3: UI & Integration Testing, Tier 4: QA & Security STRIDE Threat Modeling

### Community 274 - "dashboard/page.tsx"
Cohesion: 0.07
Nodes (66): framer-motion, Tier 1: Space & Time Complexity Testing, Tier 1: Space & Time Complexity Testing, CreatorPage(), QRPaymentModal, TransactionPreviewData, DashboardPage(), TabId (+58 more)

### Community 280 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

## Knowledge Gaps
- **516 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+511 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 620 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `socialPublisher.ts`, `workerPool`, `ZapIcon`, `react`, `icons.tsx`, `socialConnectionStore.ts`, `ConnectionsSection.tsx`, `overlay.ts`, `package.json`, `dashboard/page.tsx`, `zero_fake_invariant.test.tsx`, `leaderboard/[creatorId]/page.tsx`, `social/publish/route.ts`, `creatorProfiles.ts`, `analyze/route.ts`, `[slug]/about/page.tsx`, `app/layout.tsx`, `XIcon`, `channel/route.ts`, `highlightDetector.ts`, `rateLimiter.ts`, `ffmpegClipper.ts`, `chatModerator.ts`?**
  _High betweenness centrality (0.183) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `DashboardPage()` (e.g. with `BellIcon()` and `DollarSignIcon()`) actually correct?**
  _`DashboardPage()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _516 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `socialPublisher.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1422924901185771 - nodes in this community are weakly interconnected._
- **Why does `CAADP v3 Master Plan: Monochrome Obsidian Redesign & Core Engines` connect `README.md` to `chatModerator.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `ShieldCheckIcon()` (e.g. with `AboutPage()` and `DashboardPage()`) actually correct?**
  _`ShieldCheckIcon()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._