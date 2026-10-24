# Streamly Technical Stack, Language Migration Strategy & Architecture Decision Records (ADRs)

This specification defines the technology architecture, language performance evaluation, and permanent decision records for Streamly Enterprise.

## 1. Production Technology Stack

```yaml
production_tech_stack:
  frontend_tier:
    framework: "Next.js 15.5.27 (App Router)"
    core_library: "React 19.0.0"
    type_system: "TypeScript 5.8 (Strict Mode, noImplicitAny, strictNullChecks)"
    styling_engine: "Tailwind CSS 3.4 with Monochromatic Zinc Tokens & CSS Variables"
    iconography: "Lucide React (Standardized scales: 14px, 16px, 20px, 24px)"
    motion: "Framer Motion 12.0 for physical layout transitions"
  backend_edge_and_api:
    runtime: "Node.js 24 LTS (libuv Event Loop)"
    api_architecture: "Next.js Route Handlers (HTTP/2 REST + Server-Sent Events)"
    rate_limiter: "Token Bucket Limiter (Synchronous in-memory LRU + Redis Lua atomic script)"
    concurrency_pool: "Custom Bounded Worker Pool Semaphore (max 2 concurrent FFmpeg, max 8 queue)"
  video_processing_engine:
    primary_engine: "Native FFmpeg 7.x Child Process Supervisor (-threads 2, -preset veryfast)"
    native_worker_migration_target: "Go / Rust Native CLI Microservice (streamly-transcoder)"
  data_and_caching_tier:
    state_store: "In-Memory LRU Cache with Redis Streams / BullMQ distributed queue interface"
    storage_boundary: "Isolated Filesystem (storage/vods/ and public/clips/ with canonical sandbox)"
  testing_and_quality:
    test_runner: "Vitest 5.0.5 with Happy-DOM and Oxc JSX compilation"
    linter: "Anti-Slop Linter (.agents/scripts/anti_slop_linter.py) enforcing 12 design standards"
```

## 2. Multi-Language High-Performance Migration Evaluation

```yaml
language_migration_evaluation:
  problem_statement: "Video frame manipulation, aspect ratio cropping (16:9 to 9:16), audio spectrogram analysis, and 25,000 msg/sec chat velocity z-score calculation require high computational efficiency, predictable memory bounds, and zero garbage collection pauses."
  language_candidates:
    option_a_typescript_node:
      pros: "Unified codebase, zero cross-compilation overhead, instant development speed"
      cons: "Node single-thread event loop can starve if heavy CPU transcoding is un-isolated; relies on external FFmpeg binaries"
      current_role: "Ingress routing, API validation, session management, UI rendering"
    option_b_rust:
      pros: "Zero-cost abstractions, fearless concurrency, memory safety without GC pauses, direct C-FFmpeg bindings via ffmpeg-next, sub-millisecond timeline seeking"
      cons: "Steep syntax overhead, longer compile times"
      suitability_score: "9.5/10 for native video transcoder daemon"
    option_c_go:
      pros: "Extremely fast compilation, lightweight goroutines for 25,000 msg/sec chat ingest, native HTTP/2 & gRPC streaming, simple deployment binaries"
      cons: "GC pauses (though minimal), less direct hardware SIMD intrinsics than Rust"
      suitability_score: "9.0/10 for chat velocity stream aggregator"
  migration_architecture_roadmap:
    phase_1_immediate: "Stateless Node.js child_process supervisor with strict thread bounds (-threads 2), AbortSignal cancellation, and 2-phase process termination"
    phase_2_production_scale: "Extract video slicing into a standalone Go/Rust binary (streamly-cutter) communicating over Unix domain sockets or localhost gRPC, eliminating Node CPU contention"
```

## 3. Architecture Decision Records (ADRs)

```yaml
architecture_decision_records:
  ADR_001_MODULAR_MONOLITH_WITH_WORKER_POOL:
    title: "Modular Monolith Ingress with Local Bounded Worker Pool"
    status: "ACCEPTED"
    context: "Streamly requires high-density creator workstation interfaces alongside CPU-intensive video slicing."
    decision: "Retain Next.js 15 App Router as the single deployment artifact, with API routes delegating CPU-heavy tasks to a bounded Semaphore worker pool (max 2 concurrent jobs, max 8 queue slots) that immediately sheds load with HTTP 503 when saturated."
    consequences: "Prevents container OOM killer events and guarantees sub-85ms p99 response times for public tipping and overlay endpoints."

  ADR_002_ZERO_DEMO_AND_DATA_PURITY:
    title: "Complete Ban on Fake, Demo, and Simulated Data Across All Layers"
    status: "ACCEPTED"
    context: "Hackathon prototypes frequently seed mock clips, fake revenue numbers, and simulated progress loops, which undermines product trust in enterprise production."
    decision: "Enforce zero fake data in all production views. If 0 clips or 0 tips exist, interfaces must render clean, actionable empty states. If third-party credentials are not configured, APIs must return HTTP 422 with actionable remediation steps rather than emitting synthetic dummy URLs."
    consequences: "Eliminates user confusion, protects against unverified claims, and guarantees authentic operational transparency."

  ADR_003_DUAL_THEME_MONOCHROMATIC_ZINC:
    title: "Strict Monochromatic Zinc Dark Mode & Clean Light Studio"
    status: "ACCEPTED"
    context: "Generic AI templates default to washed-out blue/slate dark surfaces (slate-900, slate-950) that look amateurish."
    decision: "Standardize on pure #ffffff canvas in light mode and neutral monochromatic zinc (#09090b, #121212, #18181b, #27272a) in dark mode per Rule 25. Enforce zero FOUC using an inline blocking head script."
    consequences: "Aesthetic consistency across 100% of views, full WCAG 2.2 AA contrast compliance, and complete protection of OBS overlay transparency."

  ADR_004_SSRF_AND_CANONICAL_SANDBOX_DEFENSE:
    title: "Multi-Tier SSRF Prevention and Canonical Path Sandboxing"
    status: "ACCEPTED"
    context: "Connecting to user-provided stream URLs and processing raw video files creates SSRF and path traversal hazards."
    decision: "Enforce HTTPS-only protocol whitelisting, domain whitelisting (YouTube, Twitch), synchronous DNS pre-lookup with link-local/private CIDR blacklisting, and canonical path prefix validation on all VOD paths."
    consequences: "Complete mitigation of cloud metadata extraction (169.254.169.254) and directory traversal exploits."

  ADR_005_SEGREGATED_SRE_HEALTH_PROBES:
    title: "Zero-Dependency Liveness and Queue-Aware Readiness Probes"
    status: "ACCEPTED"
    context: "Checking external services in Kubernetes liveness probes causes cascading pod restarts under heavy traffic."
    decision: "Segregate /api/health/liveness (zero-dependency event loop ping, <1ms) from /api/health/readiness (reports worker queue depth and returns HTTP 503 when saturated)."
    consequences: "Prevents liveness death spirals while allowing upstream ingress proxies to shed incoming load gracefully."
```
