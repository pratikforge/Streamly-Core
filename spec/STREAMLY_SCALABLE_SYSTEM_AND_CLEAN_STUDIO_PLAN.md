# Streamly Scalable System Architecture, Clean Studio & Real Endpoints Plan

This specification establishes the production architecture for Streamly, fortified by the Multi-Subagent Engineering Council (Security, Scalability, and Frontend Critics). It eliminates AI slop, duplicate navigation, and mock simulations while implementing a dual-theme design system, real backend connection endpoints, and horizontally scalable stream ingestion and video processing.

## 1. System Design Specification Routing & Architecture Alignment

```yaml
system_design_routing_compliance:
  specification_guide: "spec_universal/system_design/00_system_design_routing_and_navigation_guide.md"
  phases_addressed:
    phase_1_capacity_and_sla:
      reference_doc: "01_non_negotiable_rules_and_principles.md"
      sections: ["Section 8: Quantitative Estimation", "Section 9: SPOF Invariants", "Section 10: SRE Latency Budget"]
      parameters:
        peak_qps: 15000
        stream_chat_throughput: "25,000 msgs/sec aggregate"
        video_slicing_concurrency: "2 concurrent FFmpeg jobs per pod (bounded queue depth 8)"
        p99_target_latency_api: "85ms"
        p99_target_latency_ingest: "25ms"
        elu_equivalent_load_units: 18500
        storage_multiplier: "5.5x (raw VOD + HLS segments + 9:16 cuts + audio stems)"
    phase_2_macro_architecture:
      reference_doc: "04_system_archetypes_and_decision_matrices.md"
      sections: ["Section 1: Architecture Selection", "Section 2: Archetype Matrix", "Section 3.2: Protocol Matrix"]
      archetype: "Modular Monolith with Event-Driven Background Worker Queue"
      protocols:
        client_to_edge: "HTTP/2 REST + Server-Sent Events (SSE) for Real-Time Alerts"
        worker_queue: "Bounded Worker Queue with CPU/Thread Clamping (-threads 2, -preset veryfast)"
        video_processing: "Stateless Node Child Processes with 2-Phase Process Supervisor (SIGTERM + 3s SIGKILL)"
    phase_3_ingress_load_balancing_and_resilience:
      reference_doc: "02_high_level_design_and_distributed_systems.md"
      sections: ["Section 2: Consistent Hashing", "Section 7: Token Bucket & Circuit Breakers", "Section 10: Ingress & Discovery"]
      load_balancing: "Least Connections with Weighted Round-Robin fallback across worker pods"
      rate_limiting: "Atomic Redis Lua Token Bucket (120 req/min tipping, 30 req/min video cut) with synchronous in-memory LRU fallback (factor 0.5)"
      circuit_breaking: "Consecutive 5xx threshold = 5; reset timeout = 15s; half-open trial = 3 requests"
      concurrency_clamping: "Bounded Semaphore (max 2 active FFmpeg jobs per pod, max queue 8) with immediate HTTP 503 shedding"
    phase_4_domain_modeling_and_concurrency:
      reference_doc: "03_low_level_design_and_object_oriented_architecture.md"
      sections: ["Section 1: Tactical DDD", "Section 3: Concurrency Physics", "Section 6: Secondary Indexing"]
      aggregate_roots: ["StreamSessionAggregate", "TipLedgerAggregate", "HighlightClipAggregate"]
      concurrency_lock: "Optimistic Concurrency with version token + Redis Distributed Lock for clip extraction"
    phase_5_observability_and_sre:
      reference_doc: "06_observability_telemetry_and_reliability_engineering.md"
      sections: ["Section 2: SRE Multi-Burn-Rate Alerting", "Section 3: RED Method", "Section 7: Health Probes"]
      health_probes:
        livez:
          endpoint: "/api/health/liveness"
          sla: "Zero-dependency event loop ping; execution time < 1ms; returns 200 unconditional unless event loop is deadlocked"
        readyz:
          endpoint: "/api/health/readiness"
          sla: "Reports queue depth and graceful shutdown state; returns 503 when queue >= 8 to trigger upstream load shedding without pod termination"
        startupz:
          endpoint: "/api/health/startup"
          sla: "Verifies filesystem write access to /public/clips and /public/uploads"
      telemetry: "OpenTelemetry Span Context Propagation with W3C traceparent headers"
    phase_6_deployment_governance_and_finops:
      reference_doc: "07_deployment_operations_governance_and_finops.md"
      sections: ["Section 1: Blue/Green Deployment", "Section 3: FinOps Resource Allocation"]
      ddl_lock_safety: "Zero-downtime expand/contract schema evolution"
```

## 2. Fortified Milestone Execution Trajectory

```yaml
milestones:
  - milestone_id: "M01_FRONTEND_AUDIT_AND_NAVIGATION_CLEANUP"
    phase_name: "Frontend Audit, Sidebar De-compounding & Redundant Nav Elimination"
    objective: "Eliminate all 15 cardinal AI slop anti-patterns, de-compound sidebar tabs into 8 dedicated single-responsibility routes, enforce singular sidebar navigation with clean topbar breadcrumbs, and provide a non-clipping mode-adaptive vector SVG brandmark"
    designated_skills:
      - "frontend-audit"
      - "frontend-ui-engineering"
      - "design-taste-frontend"
    input_contracts:
      prerequisite_files:
        - "src/app/dashboard/page.tsx"
        - "next.config.mjs"
        - "src/components/ui/sidebar.tsx"
        - "src/components/dashboard/HighlightSection.tsx"
    autonomous_execution_steps:
      1_next_config_cleanup: "Set devIndicators: false in next.config.mjs and add defensive CSS in globals.css hiding [data-nextjs-dev-tools-button] and nextjs-portal to physically purge the bottom-left floating badge in both dev and prod"
      2_svg_brandmark_creation: "Create src/components/brand/StreamlyBrandLogo.tsx rendering a responsive, non-clipping vector SVG brandmark (<svg viewBox='0 0 32 32'>) without enclosing dark-box borders, adapting to light (#0f172a / #4f46e5) and dark (#ffffff / #818cf8) themes"
      3_sidebar_decompounding: "Split compound sidebar tabs into 8 distinct single-responsibility routes: Overview, Highlights, Clipper, Safety, Widgets, Goals, Alerts, Settings"
      4_component_extraction: "Extract video clipping, 9:16 vertical re-framing, and MP4 export logic from HighlightSection.tsx into src/components/dashboard/ClipperSection.tsx; create dedicated src/components/dashboard/AlertsSection.tsx for OBS chime selection and SSE test broadcasts"
      5_purge_redundant_navbars: "Remove duplicate tab buttons from header (lines 259-282) and delete the horizontal tab strip from main workspace (lines 311-330); establish sidebar as singular navigation source"
      6_topbar_hygiene: "Structure topbar strictly with: Left Breadcrumbs (Studio / {ActiveTab}), Right Controls (ThemeToggle, Public Tip Link with ExternalLink, Creator Profile Avatar + Handle)"
      7_anti_slop_data_sanitization: "Purge hardcoded fake tips, fake KPI metrics, fake buzzword badges (PRO CREATOR • 0% Platform Cut), fake live buffer burst simulations, and decorative emoji (🚀); render clean, functional empty states when no live transactions exist"
    output_artifacts:
      primary_target: "src/app/dashboard/page.tsx"
      schema_definition: "High-density clean dashboard with singular 8-tab sidebar navigation, mode-adaptive SVG logo, clean breadcrumbs, and zero mock simulation artifacts"
    validation_gate:
      exit_criteria:
        - "devIndicators is false in next.config.mjs and dev-tools DOM elements hidden"
        - "Zero duplicate navigation tabs exist between sidebar, topbar, and main workspace"
        - "Sidebar contains exactly 8 single-responsibility tabs with zero compound '&' titles"
        - "Top brand logo renders via vector SVG with no enclosing dark box and no overflow clipping"
        - "Zero hardcoded fake transactions, fake metric badges, or mock simulation bursts in UI"
        - "Topbar displays clean breadcrumb path Studio / {ActiveTab}"

  - milestone_id: "M02_DUAL_THEME_STUDIO_SYSTEM"
    phase_name: "Light/Dark Mode Dual Studio System & Theme Switcher"
    objective: "Implement a robust light/dark mode theme engine adhering strictly to Rule 25 (monochromatic zinc/black dark mode, zero blue wash), prevent FOUC theme flickering, protect OBS overlay transparency, and provide an accessible header theme toggle"
    designated_skills:
      - "frontend-ui-engineering"
      - "design-taste-frontend"
    input_contracts:
      prerequisite_files:
        - "src/app/globals.css"
        - "tailwind.config.ts"
        - "src/app/layout.tsx"
    autonomous_execution_steps:
      1_theme_css_tokens: "Add strict .dark theme CSS variables in src/app/globals.css: canvas #09090b, surfaces #121212 / #18181b, borders #27272a, text #f8fafc; light mode: canvas #ffffff, subtle #f8fafc, borders #e2e8f0, text #0f172a"
      2_theme_toggle_component: "Create src/components/ui/ThemeToggle.tsx with Sun and Moon Lucide icons, reading and persisting active theme in localStorage with documentElement.classList sync"
      3_fouc_prevention_script: "Inject synchronous inline blocking script into <head> in src/app/layout.tsx reading localStorage('streamly-theme') and applying .dark before initial paint"
      4_obs_transparency_guard: "Ensure body:has([data-overlay-root]) and .obs-overlay-canvas enforce background: transparent !important across both light and dark themes"
      5_anti_blue_dark_audit: "Audit all dashboard components to ensure no hardcoded bg-slate-900 or blue dark mode classes remain; use dark:bg-zinc-950 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
    output_artifacts:
      primary_target: "src/components/ui/ThemeToggle.tsx"
      schema_definition: "Zero-latency local theme toggle synchronizing light and dark mode classes across all viewports with zero FOUC"
    validation_gate:
      exit_criteria:
        - "ThemeToggle switches html class between 'light' and 'dark'"
        - "Zero blue dark mode tokens (bg-slate-900 / bg-slate-950 / #0f172a) in dark mode surfaces"
        - "Dark mode surfaces strictly use neutral zinc (#09090b, #121212, #18181b, #27272a)"
        - "OBS overlay routes maintain 100% transparent backgrounds in both themes"
        - "Page reload in dark mode produces 0ms white flash (FOUC)"

  - milestone_id: "M03_REAL_STREAM_INGESTION_AND_VIDEO_ENDPOINTS"
    phase_name: "Real Stream Connection, Ingestion & Video Cutting Endpoints"
    objective: "Implement hardened stream connection validation, magic-byte verified VOD uploads, and sandboxed FFmpeg video slicing with zero SSRF or path traversal vulnerabilities"
    designated_skills:
      - "api-and-interface-design"
      - "security-and-hardening"
      - "test-driven-development"
    input_contracts:
      prerequisite_files:
        - "src/app/api/stream/upload-vod/route.ts"
        - "src/app/api/highlights/cut/route.ts"
        - "src/lib/ffmpegClipper.ts"
      security_invariants:
        - "SSRF Defense: DNS pre-lookup IP validation blocking 127.0.0.0/8, 169.254.0.0/16, RFC1918 private subnets, and link-local IPv6"
        - "Path Traversal Defense: Strict path.resolve prefix verification preventing escapes from storage/vods/ and public/clips/"
        - "File Upload Hygiene: Magic byte inspection (MP4 ftyp / WebM EBML) rejecting spoofed MIME types"
        - "Process Isolation: FFmpeg invoked with -protocol_whitelist 'file,crypto' -nostdin -threads 2 -preset veryfast and strict 60s max duration clamp"
    autonomous_execution_steps:
      1_hardened_stream_connect_api: "Create src/app/api/stream/connect/route.ts with SSRF validation: strict domain whitelist (youtube.com, youtu.be, twitch.tv), DNS pre-resolution blocking link-local/private IPs, redirect: 'error', and 3s connection timeout"
      2_magic_byte_vod_upload_api: "Refactor src/app/api/stream/upload-vod/route.ts: validate MP4/WebM magic bytes (first 32 bytes), enforce 100MB limit, generate cryptographic UUID filenames, and store strictly in isolated storage/vods/ outside direct web root"
      3_sandboxed_video_cut_service: "Harden src/lib/ffmpegClipper.ts and /api/highlights/cut: enforce canonical path sandboxing, clamp duration to [1, 60]s, sanitize ASS subtitle paths, pass -protocol_whitelist 'file,crypto' -threads 2 -preset veryfast, and route jobs through concurrency-clamped worker pool with 2-phase termination (SIGTERM + 3s SIGKILL)"
      4_empty_highlights_state: "Refactor HighlightSection.tsx to initialize with clean empty state (0 clips) when no stream/video is uploaded, providing active drag-and-drop video upload and stream URL connection controls"
    output_artifacts:
      primary_target: "src/app/api/stream/connect/route.ts"
      schema_definition: "Hardened REST endpoints handling real video uploads, real stream validation, and real video slicing"
    validation_gate:
      exit_criteria:
        - "POST /api/stream/connect with 'http://169.254.169.254/latest/meta-data' returns HTTP 400 SSRF Blocked"
        - "POST /api/stream/connect with 'http://127.0.0.1:8080' returns HTTP 400 SSRF Blocked"
        - "POST /api/stream/upload-vod rejects text/html files disguised with video/mp4 MIME header"
        - "POST /api/highlights/cut with vodPath='../../../../etc/passwd' returns HTTP 400 Invalid Path"
        - "FFmpeg child processes run with protocol_whitelist and guaranteed SIGKILL after timeout"

  - milestone_id: "M04_REAL_SOCIAL_PUBLISHER_AND_CREDENTIAL_CHECK"
    phase_name: "Real Social Platform Connection & Dispatch Engine"
    objective: "Implement authenticated social platform credential verification and dispatch engine with zero secret token exposure and per-user quota isolation"
    designated_skills:
      - "api-and-interface-design"
      - "security-and-hardening"
      - "frontend-ui-engineering"
    input_contracts:
      prerequisite_files:
        - "src/app/api/social/publish/route.ts"
        - "src/components/dashboard/SocialPublishModal.tsx"
        - "src/lib/socialPublisher.ts"
      security_invariants:
        - "Authentication: Strict session/bearer token verification required on /api/social/status and /api/social/publish"
        - "Information Disclosure: Never return raw tokens, client secrets, or provider stack traces in API responses"
        - "Quota Defense: User-isolated YouTube quota tracking (1600 units/upload) preventing cross-tenant quota exhaustion"
    autonomous_execution_steps:
      1_authenticated_social_auth_check: "Create /api/social/status requiring creator authentication, returning strictly boolean platform readiness flags without revealing secret keys or token values"
      2_quota_hardened_publish_dispatch: "Refactor src/app/api/social/publish/route.ts: verify authenticated user session, enforce per-user quota ceilings in Redis, sanitize dispatch payloads, and return sanitized error codes (401, 422, 429)"
      3_modal_backend_integration: "Update SocialPublishModal.tsx to call /api/social/publish over HTTP, rendering real server response codes and connection statuses with zero synthetic setTimeout loops"
    output_artifacts:
      primary_target: "src/app/api/social/status/route.ts"
      schema_definition: "Production-grade social publisher with real API credential validation and live HTTP dispatch"
    validation_gate:
      exit_criteria:
        - "GET /api/social/status without auth header returns HTTP 401 Unauthorized"
        - "GET /api/social/status response contains zero token strings or secret keys"
        - "POST /api/social/publish validates authenticated user session and enforces per-user YouTube quota limits"
        - "Third-party API errors returned to client are sanitized with zero bearer token leakage"

  - milestone_id: "M05_SYSTEM_SCALABILITY_AND_LOAD_BALANCING"
    phase_name: "Scalability, Token Bucket Rate Limiting & Worker Pool Backpressure"
    objective: "Implement atomic Lua-based Redis token bucket rate limiting with trusted proxy IP resolution, LRU memory-bounded fallback, bounded worker pool concurrency clamping, and anti-cascading SRE health probes"
    designated_skills:
      - "security-and-hardening"
      - "observability-and-instrumentation"
      - "performance-optimization"
    input_contracts:
      prerequisite_files:
        - "src/lib/rateLimiter.ts"
        - "src/lib/workerPool.ts"
        - "src/lib/ffmpegClipper.ts"
      security_invariants:
        - "Atomicity: Token bucket consumption executed in single atomic Redis Lua script (EVAL) to eliminate TOCTOU races"
        - "IP Spoofing Defense: Extract client IP only from trusted reverse proxy headers; do not trust arbitrary client X-Forwarded-For"
        - "Memory Safety: In-memory fallback limited to LRU cache of 10,000 entries with automatic 5-minute TTL eviction"
        - "Backpressure: Worker pool queue depth clamped to 8 jobs; excess jobs immediately rejected with HTTP 503 Shedding"
    autonomous_execution_steps:
      1_atomic_token_bucket_limiter: "Create src/lib/rateLimiter.ts implementing atomic Redis token bucket via Lua script with memory-bounded LRU fallback (120 req/min for tipping, 30 req/min for video slicing) and trusted proxy IP resolution"
      2_bounded_worker_pool: "Create src/lib/workerPool.ts implementing worker queue with max 2 concurrent FFmpeg transcodes and a maximum waiting queue of 8 jobs, returning HTTP 503 with Retry-After: 5 when saturated. Wrap child processes in a supervisor enforcing: (a) -threads 2 and -preset veryfast, (b) 2-phase kill (SIGTERM + 3s SIGKILL fallback / Windows taskkill), (c) AbortSignal cancellation on client disconnect"
      3_health_probes: "Create anti-cascading health probes: src/app/api/health/liveness/route.ts (/livez) returning unconditional HTTP 200 with uptime and memory metrics (<1ms execution); src/app/api/health/readiness/route.ts (/readyz) returning 200 when workerPool.canAccept() is true and 503 when saturated"
    output_artifacts:
      primary_target: "src/lib/workerPool.ts"
      schema_definition: "Enterprise worker pool with bounded queue, process supervisor, and anti-cascading health probes"
    validation_gate:
      exit_criteria:
        - "Worker pool clamps active FFmpeg jobs to max 2 and rejects 9th queued job with HTTP 503"
        - "Child process supervisor forcefully terminates hung FFmpeg jobs after 25s + 3s grace"
        - "Aborting client HTTP request immediately terminates running FFmpeg child process"
        - "In-memory rate limiter executes check-and-decrement synchronously with zero async interleaving"
        - "/api/health/liveness returns HTTP 200 under 100% queue saturation without triggering container restarts"
        - "/api/health/readiness returns HTTP 503 when queue is full to shed incoming load"

  - milestone_id: "M06_TDD_VERIFICATION_AND_BROWSER_E2E"
    phase_name: "4-Tier TDD Suite & Kimi WebBridge Browser Verification"
    objective: "Verify all 4 testing tiers (Complexity, Logic, UI/Integration, STRIDE Security) and run full browser automated verification via Kimi WebBridge"
    designated_skills:
      - "test-driven-development"
      - "cyber-security-frameworks"
      - "browser-testing-with-devtools"
    input_contracts:
      prerequisite_files:
        - "tests/"
        - "scripts/verify_webbridge.mjs"
    autonomous_execution_steps:
      1_type_1_complexity_tests: "Create tests/scalabilityComplexity.test.ts verifying Big-O rate limiting execution time (<2ms) and worker pool queue latency"
      2_type_2_logic_tests: "Create tests/streamConnectLogic.test.ts verifying stream URL parsing, empty state fallback transitions, and theme toggle state machines"
      3_type_3_ui_integration_tests: "Create tests/cleanStudioNavigation.test.tsx verifying singular sidebar navigation, zero duplicate tab renders, and theme toggle DOM attribute mutations"
      4_type_4_stride_security_tests: "Create tests/realEndpointsSecurity.test.ts testing path traversal defense on VOD uploads, SSRF prevention on stream URLs, and XSS sanitization"
      5_webbridge_live_verification: "Execute Kimi WebBridge automated browser script to capture screenshots of light mode, dark mode, de-compounded sidebar, empty state, and real social publisher modal"
    output_artifacts:
      primary_target: "tests/realEndpointsSecurity.test.ts"
      schema_definition: "Comprehensive 4-tier automated test suite and live browser visual evidence"
    validation_gate:
      exit_criteria:
        - "All Vitest test suites pass with 100% green exit code"
        - "Anti-slop linter returns 0 violations across 15 categories"
        - "Real browser screenshots demonstrate light/dark toggle and non-clipped logo"
```

## 3. TDD 4-Tier Verification Playbook

```yaml
tdd_4tier_specification:
  type_1_space_time_complexity:
    tests:
      - "Token bucket rate limiter execution time <= 2.0ms across 10,000 rapid calls"
      - "Worker pool semaphore clamps to max 2 concurrent child processes and bounds memory"
  type_2_domain_logic:
    tests:
      - "Stream URL connector rejects invalid domains and protocols (SSRF guard)"
      - "Empty highlight state correctly transitions upon valid video upload"
      - "Theme toggle correctly persists to localStorage and mutates html class"
  type_3_ui_and_integration:
    tests:
      - "Sidebar contains no duplicate tabs matching header or main content"
      - "No compound '&' titles exist in active sidebar navigation options (8 single-purpose tabs)"
      - "SVG brandmark renders without CSS overflow clipping in both open and collapsed sidebar states"
  type_4_stride_and_owasp_security:
    threat_model:
      spoofing: "Reject unauthorized social dispatch requests without verified session"
      tampering: "Path traversal prevention on VOD file uploads and ASS subtitle files"
      repudiation: "Structured JSON audit logging on all stream connection and tip events"
      information_disclosure: "Zero exposure of social platform access tokens or secrets in API responses"
      denial_of_service: "Token bucket clamping and bounded queue backpressure on /api/stream/connect and /api/highlights/cut"
      elevation_of_privilege: "Strict role enforcement on creator dashboard endpoints"
```
