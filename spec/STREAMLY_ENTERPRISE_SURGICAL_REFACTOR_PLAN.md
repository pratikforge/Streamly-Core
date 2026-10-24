# Streamly Enterprise Surgical Refactor Plan: Zero-Fake Invariant & Clean Architecture

## Executive Context
This document defines the surgical engineering refactor plan to transform Streamly from a hackathon prototype into a full-fledged enterprise production build, strictly eliminating all fake data, mock links, simulated bursts, hardcoded presets, and backend fallback backdoors, while establishing resilient RFC 7807 error boundaries and 4-tier TDD verification.

---

## 1. Architectural Mandates & Non-Negotiable Invariants

```yaml
invariants:
  zero_fake_data_policy:
    rule: "STRICT_PROHIBITION"
    banned_tokens:
      - "fake"
      - "demo"
      - "dummy"
      - "simulation"
      - "hardcoded"
    enforcement:
      - "Zero hardcoded tip sums (e.g. ₹7,500) or message counts (e.g. 42) in initial state"
      - "Zero pre-seeded sample clips on initial mount; initial clips state must strictly be []"
      - "Zero pre-mounted sample video files (e.g. /video/bg.mp4); videoSrc defaults strictly to null / empty"
      - "Zero simulation buttons ('Simulate Clutch Spikes', 'Load Demo VOD') in customer-facing UI"
      - "Zero backend fallback mocks returning /video/bg.mp4 in /api/highlights/cut or ffmpegClipper.ts"
      - "Zero synthetic social publish URLs (e.g. https://instagram.com/reel/clip-123); unconfigured integrations must return RFC 7807 HTTP 422"

  explicit_error_transparency:
    rule: "RFC_7807_STRUCTURED_ERRORS"
    ui_fallbacks:
      empty_state: "Informative high-contrast empty state explaining required user action"
      unconfigured_integration: "Explicit error banner stating missing OAuth credentials with direct navigation link to Settings"
      network_or_stream_failure: "Detailed failure code, root cause, and retry control"
      server_or_ffmpeg_error: "RFC 7807 Problem Details (status 500/503) explaining exact execution failure"

  prohibition_of_lucide_react:
    rule: "RULE_40_BESPOKE_INLINE_SVGS"
    enforcement:
      - "Zero imports of lucide-react in new or refactored components"
      - "All icons must be written as clean, semantic inline vector SVGs (<svg viewBox=\"0 0 24 24\" ...>)"
      - "Existing lucide-react imports must be progressively eliminated during surgical component refactoring"
```

---

## 2. Refactor Milestones & Execution Workflows

```yaml
milestone_id: "M01_HIGHLIGHT_SECTION_PURGE"
phase_name: "Highlight Section Zero-Fake Purge & Empty State Implementation"
objective: "Completely purge fake clips, sample VOD, simulation buttons, fake live buffer, and slate-950 blue dark mode from HighlightSection.tsx while implementing high-contrast empty state."
designated_skills:
  - "frontend-ui-engineering"
  - "frontend-audit"
  - "anti-generic-ai-design"
input_contracts:
  prerequisite_files:
    - "src/components/dashboard/HighlightSection.tsx"
    - "spec/05_ui_ux_design_system.md"
  required_context: "Clean React functional component adhering to strict light/dark dual theme (zinc #09090b, zero blue dark mode)"
autonomous_execution_steps:
  1_purge_imports: "Remove sampleStreamEvents import from src/components/dashboard/HighlightSection.tsx."
  2_reset_state_to_zero: "Initialize highlights to [] (empty array). Initialize activeHighlight to null. Initialize videoSrc to ''. Initialize liveBuffer to { isActive: false, messagesCount: 0, tipsCount: 0, tipsSum: 0, elapsedSeconds: 0 }. Initialize connectorUrl to '', connectedSourceLabel to '', isConnectedStream to false. Initialize customChatInput to '', vodPathInput to '', vodFileName to '', chatFileName to ''."
  3_delete_simulation_controls: "Completely delete handleSimulateBurst, handleLoadDemoPreset, 'Simulate Clutch Spikes' button, 'Load Demo VOD' button, and fake stream canvas ('Streamly Video Feed [Active Stream]')."
  4_fix_endpoint_target: "In handleCutClip, fix API route target from '/api/ffmpeg/cut' to '/api/highlights/cut'. Remove fallbackUrl = '/video/bg.mp4' generation."
  5_implement_dual_theme_empty_state: "Render clean high-contrast EmptyState component when highlights.length === 0, featuring Sparkles icon, clear heading 'No Clips Detected', and descriptive guidance on uploading a VOD or connecting a stream. Apply dark:bg-[#09090b] and dark:border-zinc-800, removing all slate-900/950 classes."
output_artifacts:
  primary_target: "src/components/dashboard/HighlightSection.tsx"
  schema_definition: "TypeScript React Component with zero fake constants, strict dual-theme styling, and RFC 7807 error banners"
validation_gate:
  exit_criteria:
    - "HighlightSection initial render has 0 clips rendered"
    - "No string containing 'Simulate' or 'Demo' exists in the JSX"
    - "Live buffer initial counter renders 0 messages and ₹0 tips"
    - "Zero references to /video/bg.mp4 as fallback"
    - "Empty state is visually verified in light and monochromatic dark mode"

---

milestone_id: "M02_CLIPPER_SECTION_PURGE"
phase_name: "Clipper Section Default VOD Purge & Dropzone Enhancement"
objective: "Remove hardcoded default /video/bg.mp4 from ClipperSection.tsx, bind dynamic vodPath, and present a clean upload dropzone and URL input with explicit error banner."
designated_skills:
  - "frontend-ui-engineering"
  - "frontend-audit"
input_contracts:
  prerequisite_files:
    - "src/components/dashboard/ClipperSection.tsx"
autonomous_execution_steps:
  1_purge_default_video: "Change initial initialVideoSrc prop default to null. Initialize videoSrc state to null or empty string. Reset initialTitle to '', trimStart to 0, trimEnd to 0."
  2_mount_empty_dropzone: "Ensure the file dropzone and URL inputs are prominently shown as primary intake when videoSrc === null. Clamp trim bounds to 0."
  3_bind_dynamic_vod_path: "In handleExportClip, bind vodPath dynamically to the uploaded video file name or blob URL rather than hardcoding 'public/video/bg.mp4'."
  4_implement_error_banner: "Replace empty if (!response.ok) { /* Fallback */ } and catch { /* Fallback */ } blocks with an explicit amber/red error callout displaying the error message and a retry button."
output_artifacts:
  primary_target: "src/components/dashboard/ClipperSection.tsx"
  schema_definition: "TypeScript React Component with safe null video handling and transparent error reporting"
validation_gate:
  exit_criteria:
    - "ClipperSection mounts with no auto-playing or preloaded video"
    - "Dropzone and file picker accept valid MP4/WebM files"
    - "Export clip sends dynamic vodPath, not 'public/video/bg.mp4'"
    - "Failed exports display visible error callouts, not silent success flags"

---

milestone_id: "M03_SOCIAL_PUBLISH_ZERO_FAKE_API_AND_MODAL"
phase_name: "Social Publishing Real OAuth Enforcement & Modal UX Fortification"
objective: "Replace synthetic dummy URLs in /api/social/publish/route.ts with RFC 7807 HTTP 422, replace 2x2 button grid in SocialPublishModal.tsx with compact select dropdown, and render error banners."
designated_skills:
  - "api-and-interface-design"
  - "security-and-hardening"
  - "frontend-ui-engineering"
input_contracts:
  prerequisite_files:
    - "src/app/api/social/publish/route.ts"
    - "src/components/dashboard/SocialPublishModal.tsx"
    - "spec/06_backend_design_and_data_model.md"
autonomous_execution_steps:
  1_purge_synthetic_urls: "In src/app/api/social/publish/route.ts, delete lines returning fake 'https://instagram.com/reel/...' and 'https://youtube.com/shorts/...' links."
  2_implement_rfc7807_error: "When OAuth access token is unconfigured, return HTTP 422 with application/problem+json containing code: 'ERR_AUTH_MISSING_CREDENTIALS', title: 'Platform Account Not Connected', and explicit remediation guide."
  3_replace_button_jungle: "In src/components/dashboard/SocialPublishModal.tsx, replace the 2x2 platform button grid with a clean, accessible <select> dropdown styled with hairline borders (conforming to Rule 5)."
  4_render_rfc7807_error_banner: "In SocialPublishModal.tsx, unpack RFC 7807 error fields (title, detail, remediation) and render an explicit error banner with a direct navigation link to Settings, refusing to claim false success."
output_artifacts:
  primary_target: "src/app/api/social/publish/route.ts"
  secondary_target: "src/components/dashboard/SocialPublishModal.tsx"
  schema_definition: "RFC 7807 compliant API endpoint and corresponding UI modal"
validation_gate:
  exit_criteria:
    - "POST /api/social/publish with unconfigured credentials returns HTTP 422 application/problem+json"
    - "Response JSON contains error code and remediation string, zero fake URLs"
    - "SocialPublishModal contains zero button grids"
    - "SocialPublishModal displays error banner when unconfigured and does not render 'PUBLISHED LINK'"

---

milestone_id: "M04_DEAD_CODE_AND_SAMPLE_DATA_ELIMINATION"
phase_name: "Dead Code, Sample Data Isolation & Bundle Cleanup"
objective: "Isolate sample data files from production build bundles and eliminate orphaned imports."
designated_skills:
  - "code-simplification"
  - "code-review-and-quality"
input_contracts:
  prerequisite_files:
    - "src/mock/sampleStreamEvents.ts"
autonomous_execution_steps:
  1_audit_references: "Audit all imports of sampleStreamEvents across src/."
  2_isolate_or_prune: "Ensure sampleStreamEvents is strictly restricted to test fixtures under tests/ and excluded from client bundles."
  3_verify_bundle: "Run npx tsc --noEmit and npm run build to verify zero broken imports or tree-shaking leaks."
output_artifacts:
  primary_target: "Production bundle without sample data references"
  schema_definition: "Clean TypeScript AST graph"
validation_gate:
  exit_criteria:
    - "npm run build completes with zero compiler warnings"
    - "Zero runtime references to sampleStreamEvents in client bundle"

---

milestone_id: "M06_BACKEND_API_FAKE_DATA_PURGE"
phase_name: "Backend Video Slicing & AI Route Fake Data Purge (RFC 7807)"
objective: "Purge silent /video/bg.mp4 fallback responses and hardcoded highlight arrays from backend APIs and ffmpegClipper library."
designated_skills:
  - "api-and-interface-design"
  - "security-and-hardening"
input_contracts:
  prerequisite_files:
    - "src/app/api/highlights/cut/route.ts"
    - "src/app/api/highlights/analyze/route.ts"
    - "src/lib/ffmpegClipper.ts"
    - "src/app/api/stream/connect/route.ts"
autonomous_execution_steps:
  1_purge_cut_route_fallback: "In src/app/api/highlights/cut/route.ts, delete lines returning HTTP 200 with { clipUrl: '/video/bg.mp4', status: 'FALLBACK' }. Replace with RFC 7807 HTTP 500 error response detailing FFmpeg failure."
  2_purge_analyze_route_fallback: "In src/app/api/highlights/analyze/route.ts, delete getOfflineFallbackHighlights that injected 3 fake clutch clips. Return RFC 7807 HTTP 503 Service Unavailable when Gemini API is unconfigured."
  3_purge_ffmpeg_clipper_fallbacks: "In src/lib/ffmpegClipper.ts, remove fallbackPeaks array and fallback return of '/video/bg.mp4'. Throw explicit descriptive Error on failure."
  4_harden_stream_connect: "In src/app/api/stream/connect/route.ts, purge catch { reachable = true }; if HEAD request fails, return RFC 7807 HTTP 502 with detailed stream connection diagnosis."
output_artifacts:
  primary_target: "src/app/api/highlights/cut/route.ts"
  secondary_targets:
    - "src/app/api/highlights/analyze/route.ts"
    - "src/lib/ffmpegClipper.ts"
    - "src/app/api/stream/connect/route.ts"
  schema_definition: "Hardened backend routes with zero mock fallbacks"
validation_gate:
  exit_criteria:
    - "/api/highlights/cut returns HTTP 500 on missing video, never /video/bg.mp4"
    - "/api/highlights/analyze returns HTTP 503 when API key is missing, never hardcoded clips"
    - "/api/stream/connect returns HTTP 502 when stream is unreachable, never reachable = true"

---

milestone_id: "M07_GLOBAL_STORE_AND_OVERLAYS_SANITIZATION"
phase_name: "Global Zustand Store & Overlay Mock Purge"
objective: "Sanitize src/store/index.ts and overlay pages from hardcoded revenue, mock tippers, and demo alerts."
designated_skills:
  - "frontend-ui-engineering"
  - "code-simplification"
input_contracts:
  prerequisite_files:
    - "src/store/index.ts"
    - "src/app/overlay/goals/[creatorId]/page.tsx"
autonomous_execution_steps:
  1_sanitize_zustand_store: "In src/store/index.ts, initialize currentAlert to null. Reset currentCreator.goal.currentINR to 0. Isolate or remove alertsPool fake tippers."
  2_sanitize_overlay_pages: "In src/app/overlay/goals/[creatorId]/page.tsx, replace hardcoded currentAmount: 37500 with dynamic 0 or URL parameter."
output_artifacts:
  primary_target: "src/store/index.ts"
  secondary_target: "src/app/overlay/goals/[creatorId]/page.tsx"
  schema_definition: "Sanitized state store with zero pre-seeded demo revenue"
validation_gate:
  exit_criteria:
    - "Store mounts with currentAlert: null and goal currentINR: 0"
    - "Zero references to fake tippers in production state"

---

milestone_id: "M05_4TIER_TDD_TEST_SUITE_AND_VERIFICATION"
phase_name: "Comprehensive 4-Tier Automated TDD Verification"
objective: "Implement and execute all 4 test categories mandated by Rule 8, followed by Kimi WebBridge automated browser validation."
designated_skills:
  - "test-driven-development"
  - "performance-optimization"
  - "cyber-security-frameworks"
  - "kimi-webbridge"
input_contracts:
  prerequisite_files:
    - "tests/"
    - "spec_universal/tdd_4tier_testing_template.md"
autonomous_execution_steps:
  1_type1_complexity_tests: "Execute space and time complexity benchmarks for HighlightSection and ClipperSection render cycles with generous, non-flaky bounds (performance.now() upper bound < 150ms per Rule 15)."
  2_type2_logic_tests: "Verify zero-fake invariant: initial state contains 0 clips, ₹0 tips, 0 messages, null videoSrc, and zero 'Simulate' or 'Demo' strings."
  3_type3_integration_tests: "Verify SocialPublishModal renders RFC 7807 error banner upon receiving HTTP 422."
  4_type4_security_tests: "Verify STRIDE threat tests: tampering with publish requests without valid OAuth fails securely without leaking credentials or returning fake success URLs."
  5_kimi_browser_verification: "Drive real browser via Kimi WebBridge to navigate to http://localhost:3000, verify clean light and dark modes, verify empty states in Highlights and Clipper, and capture high-resolution screenshots."
output_artifacts:
  primary_target: "tests/zero_fake_invariant.test.tsx"
  verification_report: "verification_screenshots/enterprise_verification_report.md"
  schema_definition: "All tests passing, 0 linter violations, verified browser screenshots"
validation_gate:
  exit_criteria:
    - "100% of vitest tests pass (all 4 tiers)"
    - "anti_slop_linter.py reports 0 violations"
    - "Kimi WebBridge confirms zero fake clips, zero fake currency, zero simulate buttons in live DOM"
```

---

## 3. 4-Tier TDD Testing Specifications

### Tier 1: Space & Time Complexity Testing
- **Target:** Initial mount and render time of `HighlightSection` and `ClipperSection`.
- **Threshold:** `performance.now()` delta $< 150\text{ms}$ in Happy-DOM test environment (calibrated per Rule 15).
- **Memory Allocation:** Zero unbounded memory leak from timers or unmemoized callback chains.

### Tier 2: Functional Logic Testing
- **Target:** State transitions and data contracts.
- **Assertions:**
  - `expect(screen.queryByText(/simulate/i)).toBeNull()`
  - `expect(screen.queryByText(/demo/i)).toBeNull()`
  - `expect(screen.getByText(/no clips detected/i)).toBeInTheDocument()`
  - `expect(screen.getByText(/0 messages/i)).toBeInTheDocument()`
  - `expect(screen.getByText(/₹0/i)).toBeInTheDocument()`

### Tier 3: UI & Integration Testing
- **Target:** Modal workflows and API error response integration.
- **Assertions:**
  - Mock API response with HTTP 422 `{ code: 'ERR_AUTH_MISSING_CREDENTIALS', detail: 'OAuth token missing' }`.
  - Verify modal renders error banner with red/amber styling.
  - Verify "PUBLISHED LINK" card is NOT rendered.
  - Verify platform selection renders as `<select>` dropdown.

### Tier 4: QA & Security STRIDE Threat Modeling
- **Spoofing & Tampering:** Client cannot inject arbitrary external URLs without server-side validation.
- **Information Disclosure:** Error responses do not leak internal API keys, server directory paths, or stack traces.
- **Denial of Service:** SSRF protection on `/api/stream/connect` prevents connections to localhost (`127.0.0.1`), loopback, or cloud metadata services (`169.254.169.254`).
