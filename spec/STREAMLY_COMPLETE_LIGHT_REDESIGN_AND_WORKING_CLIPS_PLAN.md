# Streamly Comprehensive Light Redesign, Working AI Clipper & Simulated Social Publisher
## Hybrid YAML TDD Implementation & Scalable Verification Plan

Canonical operational blueprint to execute the 100% light redesign of Streamly, eliminate all UI contrast issues and dark artifacts on the dashboard, make the AI clipping section completely interactive with seamless Clip Studio integration, and implement a fully interactive multi-platform publishing workflow (with zero real external uploading), verified empirically in browser via Playwright and Kimi WebBridge.

---

## 1. Safety Guardrails & Non-Negotiable Operational Invariants

```yaml
mandatory_plan_guardrails_block:
  harmful_command_boundaries: "Strictly zero destructive shell commands (rm -rf, format, DROP DATABASE, git push --force per Rule 32). Automated interceptor active in .agents/hooks.json."
  strictly_no_real_uploading: "CRITICAL USER CONSTRAINT: Under NO circumstances should any video or asset be uploaded to real external social media platforms (Instagram, YouTube, TikTok, Bluesky). All publish buttons MUST be fully interactive with simulated progress, container transcoding validation, quota verification, and simulated success URLs without actual external API requests."
  light_studio_invariants: "Strict adherence to anti-generic AI design invariants (DESIGN.md): Pure white (#ffffff) canvas, light zinc/slate (#f8fafc) secondary surfaces, neutral hairline borders (#e2e8f0), dark slate (#0f172a) typography. Zero blue/navy dark mode, zero hardcoded dark hex codes (#07060B, #0B0A12, #111113), zero white text on white cards, zero pulsing colored status dots, zero fake badges."
  reversibility_and_rollback: "All development occurs on dedicated feature branches (feat/light-dashboard-and-working-clipper). Rollback is deterministic via git branch reset."
  verification_mandate: "Visual and interactive verification in the real browser via Kimi WebBridge (http://127.0.0.1:10086) with full viewport screenshots, DOM snapshots, and button click confirmation before any merge."
  cleanroom_ip_sanitization: "Zero competitor brand names or trademark strings in UI, code, or comments. Use Streamly Clip Studio, Streamly Highlights, and standard video processing nomenclature."
```

---

## 2. Graphify Codebase Navigation & Target Mapping

```yaml
graphify_protocol:
  pre_execution_search:
    action: "Query graphify knowledge graph for dashboard layout, highlight clipper, and social publisher symbols."
    commands:
      - "graphify query 'HighlightSection dashboard page globals.css'"
      - "graphify query 'socialPublisher clip studio viralityScorecard'"
  post_execution_update:
    action: "Execute graphify update . immediately following code modifications to synchronize the AST symbol graph."
```

---

## 3. Milestone Execution Sequence

```yaml
milestone_execution_sequence:
  - milestone_id: "M01_DASHBOARD_100PCT_LIGHT_STUDIO_OVERHAUL"
    phase_name: "Dashboard & Navigation 100% Light Studio Redesign"
    objective: "Eliminate all dark backgrounds (#07060B, #0B0A12, #111113) and unreadable white-on-white text from src/app/dashboard/page.tsx, refactoring sidebar, topbar, KPI cards, alerts, and tables to pure light studio design tokens."
    designated_skills:
      - "frontend-ui-engineering"
      - "21st-ui-build"
      - "anti-generic-ai-design"
    input_contracts:
      prerequisite_files:
        - "src/app/dashboard/page.tsx"
        - "src/app/globals.css"
        - "DESIGN.md"
      required_context: "Isolated feature branch feat/light-dashboard-and-working-clipper checked out"
    autonomous_execution_steps:
      1_refactor_dashboard_containers: "Replace root div bg-[#07060B] with bg-slate-50 text-slate-900. Replace sidebar bg-[#0B0A12] with bg-white border-r border-slate-200. Replace header bg-[#0B0A12]/90 with bg-white/95 backdrop-blur-md border-b border-slate-200."
      2_fix_kpi_cards_and_typography: "Refactor KPI cards to bg-white border border-slate-200 shadow-xs. Replace text-white with text-slate-900 font-extrabold for all metrics and headings. Ensure subtitles use text-slate-600 and badges use calm emerald/indigo tones."
      3_modernize_tabs_and_controls: "Update tab buttons to high-contrast light states: active tab bg-slate-900 text-white font-semibold, inactive tab text-slate-600 hover:text-slate-900 hover:bg-slate-100. Standardize control heights to h-9/h-10."
      4_refactor_test_alert_and_table: "Convert Broadcast Test Alert container from bg-[#111113] to bg-white border border-slate-200. Convert tips table to pure light table with bg-white, border-slate-200, text-slate-900 names, text-slate-600 timestamps, and emerald tabular amount numerals."
      5_overhaul_tts_drawer_and_widgets: "Refactor src/components/dashboard/TTSModerationDrawer.tsx and widget tabs to light surfaces, eliminating bg-black/60 containers and ensuring clear readable text."
    output_artifacts:
      primary_target: "src/app/dashboard/page.tsx"
      schema_definition: "Fully light-mode React dashboard component with zero dark background hex codes and zero contrast regressions"
    testing_harness:
      type_1_complexity: "Verify DOM tree render time under 16ms and zero layout thrashing on window resize."
      type_2_logic: "Verify activeTab state transitions cleanly across OVERVIEW, HIGHLIGHTS, TTS_SAFETY, WIDGETS, GOALS, and SETTINGS."
      type_3_ui_integration: "Verify text contrast ratio >= 14:1 (WCAG AAA) across all KPI headings and body labels in light mode."
      type_4_stride_security: "Verify test alert trigger uses authenticated CSRF-safe handler and does not expose backend tokens."
    validation_gate:
      exit_criteria:
        - "Zero occurrences of #07060B, #0B0A12, #111113 in src/app/dashboard/page.tsx"
        - "Zero occurrences of white-on-white text in KPI cards"
        - "npm run build compiles cleanly with zero syntax errors"

  - milestone_id: "M02_WORKING_AI_CLIPPER_AND_STUDIO_DEEP_LINK"
    phase_name: "Interactive AI Highlights Clipper & Clip Studio Integration"
    objective: "Transform HighlightSection.tsx from dark/dummy to a fully interactive Light Studio clipper with real video playback, seek controls, dynamic layout preview, and deep-link integration to /clip."
    designated_skills:
      - "frontend-ui-engineering"
      - "21st-ui-build"
      - "test-driven-development"
    input_contracts:
      prerequisite_files:
        - "src/components/dashboard/HighlightSection.tsx"
        - "src/app/clip/page.tsx"
      required_context: "M01 completed and verified"
    autonomous_execution_steps:
      1_redesign_clipper_surfaces: "Convert HighlightSection.tsx containers from bg-zinc-950/bg-zinc-900 to bg-white border border-slate-200 rounded-2xl shadow-xs. Replace text-white with text-slate-900 and text-zinc-400 with text-slate-600."
      2_enhance_video_playback_and_seeking: "Ensure the main video player cleanly loads /video/bg.mp4 or uploaded VODs, syncs playback time, and allows clicking on any highlight card to seek instantly to its startTime."
      3_add_clip_studio_navigation: "Add a prominent 'Open in Clip Studio' button on every highlight card and in the preview bar that navigates directly to /clip with full query parameters (id, title, start, end, duration, score, signals, reason)."
      4_overhaul_vertical_shorts_modal: "Modernize the 9:16 Shorts Preview modal to light studio design: pure white dialog container, dark slate typography, real 9:16 aspect ratio frame, layout mode selection (Fill, Split, Fit, Pip), kinetic subtitle preview, and action buttons."
      5_purge_dummy_social_clutter: "Remove static hardcoded fake like numbers (14.2K, 342) and replace with functional, informative creator metadata."
    output_artifacts:
      primary_target: "src/components/dashboard/HighlightSection.tsx"
      schema_definition: "Interactive Light Studio highlight detector and clipping component with Clip Studio routing"
    testing_harness:
      type_1_complexity: "Verify highlight seek time <= 50ms and video timeupdate throttling."
      type_2_logic: "Verify selecting a highlight properly updates activeHighlight, video currentTime, and URL query params for /clip navigation."
      type_3_ui_integration: "Verify clicking 'Open in Clip Studio' opens /clip with correct clip metadata populated in the editor."
      type_4_stride_security: "Verify videoSrc URLs are sanitized against javascript: or unescaped XSS injections."
    validation_gate:
      exit_criteria:
        - "HighlightSection renders in 100% light theme (bg-white, border-slate-200, text-slate-900)"
        - "All highlight cards have working Preview, Open in Clip Studio, and 9:16 Export buttons"
        - "Zero dummy static dead-ends in clipping workflow"

  - milestone_id: "M03_INTERACTIVE_SIMULATED_SOCIAL_PUBLISHING"
    phase_name: "Multi-Platform Social Publishing Simulation (Strictly No Real Uploads)"
    objective: "Implement a fully interactive, realistic simulated multi-platform publishing experience (Instagram Reels, YouTube Shorts, TikTok, Bluesky) with progress stages and mock success URLs, strictly without external network uploads."
    designated_skills:
      - "api-and-interface-design"
      - "frontend-ui-engineering"
      - "security-and-hardening"
    input_contracts:
      prerequisite_files:
        - "src/lib/socialPublisher.ts"
        - "src/app/api/social/publish/route.ts"
        - "src/components/dashboard/HighlightSection.tsx"
        - "src/app/clip/page.tsx"
      required_context: "M02 completed"
    autonomous_execution_steps:
      1_add_social_publish_modal_to_dashboard: "Add an interactive '🚀 Publish to Social' button directly to each highlight card and the 9:16 preview modal in HighlightSection.tsx."
      2_build_interactive_publisher_dialog: "Create a shared or modal publishing flow allowing creators to pick destinations (Instagram Reels, YouTube Shorts, TikTok, Bluesky), edit caption/hashtags, and click 'Publish Clip'."
      3_implement_simulation_state_machine: "Implement realistic progress state machine: (1) Validating 9:16 transcode specs -> (2) Checking platform quota budget -> (3) Simulating chunked upload -> (4) Ready! Showing simulated post URL (e.g. https://instagram.com/reel/sim_12345) with copy link button and success banner."
      4_enforce_no_real_upload_boundary: "Verify src/app/api/social/publish/route.ts strictly operates in safe simulation mode with zero external HTTP requests to Meta, Google, ByteDance, or Bluesky live servers."
      5_align_clip_studio_publishing: "Ensure the 'Publish Clip' button in src/app/clip/page.tsx utilizes the identical interactive progress state machine and simulated feedback."
    output_artifacts:
      primary_target: "src/components/dashboard/SocialPublishModal.tsx"
      schema_definition: "Interactive multi-platform publishing modal component with simulated workflow and zero network leakage"
    testing_harness:
      type_1_complexity: "Verify state machine transitions asynchronously without blocking the main React UI thread."
      type_2_logic: "Verify all 4 platforms (Instagram, YouTube, TikTok, Bluesky) transition from idle -> publishing -> success with distinct mock URLs."
      type_3_ui_integration: "Verify modal opens from both HighlightSection and /clip and displays copyable post URL upon completion."
      type_4_stride_security: "Verify zero external network packets are sent to live social API endpoints (airgap enforcement)."
    validation_gate:
      exit_criteria:
        - "Social publish buttons exist and are fully clickable on dashboard highlights and Clip Studio"
        - "Publishing displays realistic progress feedback and succeeds with mock URL"
        - "Strictly zero external social uploads occur"

  - milestone_id: "M04_PLAYWRIGHT_AND_KIMI_WEBBRIDGE_BROWSER_VERIFICATION"
    phase_name: "Automated Browser Verification via Playwright & Kimi WebBridge"
    objective: "Execute end-to-end browser verification via Kimi WebBridge and Playwright, capturing visual proof of light redesign, readable typography, interactive clipper, and working publish buttons."
    designated_skills:
      - "kimi-webbridge"
      - "browser-testing-with-devtools"
      - "verification-before-completion"
    input_contracts:
      prerequisite_files:
        - "src/app/dashboard/page.tsx"
        - "src/components/dashboard/HighlightSection.tsx"
        - "src/app/clip/page.tsx"
      required_context: "Local dev server active on http://localhost:3000 and Kimi WebBridge daemon active on http://127.0.0.1:10086"
    autonomous_execution_steps:
      1_navigate_to_dashboard_via_webbridge: "Instruct Kimi WebBridge to navigate to http://localhost:3000/dashboard, evaluate DOM styles, and capture full viewport screenshot."
      2_verify_light_tokens_and_contrast: "Verify via evaluate script that body and card backgrounds are #ffffff / #f8fafc and headings are dark slate (#0f172a), confirming zero white-on-white text."
      3_click_highlights_tab: "Use WebBridge click command to click the 'AI Highlights & Clipper' tab and take a screenshot of the light-themed clipper."
      4_test_interactive_clipping_and_modal: "Click '📱 Export 9:16 Shorts' on a highlight card, verify modal opens in light theme, and capture screenshot."
      5_test_social_publishing_interaction: "Click 'Publish to Social' in the modal, select a platform, click confirm, and verify progress and success link appear."
      6_test_clip_studio_navigation: "Click 'Open in Clip Studio', verify browser navigates to http://localhost:3000/clip, test controls, and capture screenshot."
    output_artifacts:
      primary_target: "spec/STREAMLY_BROWSER_VERIFICATION_REPORT.md"
      schema_definition: "Markdown verification report with timestamps, DOM evaluation results, and screenshot file paths"
    testing_harness:
      type_1_complexity: "Verify page load and interactive response under 500ms in real Chromium browser."
      type_2_logic: "Verify all interactive buttons trigger expected DOM state transitions."
      type_3_ui_integration: "Empirical screenshot confirmation of light theme and readable UI across all views."
      type_4_stride_security: "Verify zero console errors or uncaught CSP/CORS violations during browser navigation."
    validation_gate:
      exit_criteria:
        - "WebBridge captures verified screenshots of Dashboard Overview, Clipper, Modal, and Clip Studio"
        - "All inspected elements conform to light theme and high contrast"
        - "All interactive buttons verified working in browser"

  - milestone_id: "M05_INDEPENDENT_AUDIT_TEST_SUITE_AND_MERGE"
    phase_name: "Independent Subagent Audit, 4-Tier Automated Verification & Merge"
    objective: "Spawn independent subagent to conduct rigorous code and design review, run full Vitest suite and Next.js build, update Graphify knowledge graph, and merge into main."
    designated_skills:
      - "code-review-and-quality"
      - "graphify"
      - "git-workflow-and-versioning"
    input_contracts:
      prerequisite_files:
        - "src/app/dashboard/page.tsx"
        - "src/components/dashboard/HighlightSection.tsx"
        - "src/app/clip/page.tsx"
      required_context: "All implementation and browser verification completed"
    autonomous_execution_steps:
      1_run_automated_tests: "Execute npm test to verify all unit and integration tests pass."
      2_run_anti_slop_linter: "Execute python .agents/scripts/anti_slop_linter.py src/ to verify zero prohibited AI design patterns remain."
      3_run_production_build: "Execute npm run build to verify zero TypeScript or Next.js build errors."
      4_spawn_independent_subagent: "Spawn independent review subagent to audit code changes, verify compliance with instructions, and provide PASS/FAIL verdict."
      5_merge_branch: "Upon PASS verdict, merge feat/light-dashboard-and-working-clipper into main and run graphify update . to synchronize the AST graph."
    output_artifacts:
      primary_target: "graphify-out/graph.json"
      schema_definition: "Updated codebase symbol graph and clean git history on main"
    testing_harness:
      type_1_complexity: "Verify npm run build finishes with 22+ prerendered routes without memory leaks."
      type_2_logic: "Verify 100% test pass rate across all test suites."
      type_3_ui_integration: "Verify zero residual git conflicts or staging leaks."
      type_4_stride_security: "Verify clean git diff with zero secrets or unvetted external dependencies."
    validation_gate:
      exit_criteria:
        - "Independent subagent returns explicit PASS approval"
        - "npm test passes with 0 failures"
        - "npm run build succeeds"
        - "graphify update . completes successfully"
```

---

## 4. Fortified 4-Tier Test Harness Matrix

```yaml
tdd_4tier_verification_matrix:
  tier_1_space_time_complexity:
    - test_name: "Dashboard & Clipper DOM Render Complexity"
      metric: "Time to render dashboard with 4 highlights < 25ms; highlight seek time < 50ms"
      harness: "performance.now() benchmarking in Vitest"
  tier_2_logic_and_state:
    - test_name: "Highlight Selection & Timestamp Seek Logic"
      metric: "Clicking highlight sets activeHighlight and syncs video player currentTime"
      harness: "Component logic tests in tests/highlightSection.test.tsx"
    - test_name: "Simulated Social Publisher State Transitions"
      metric: "Platforms transition idle -> validating -> transcoding -> uploading -> success with valid mock URLs"
      harness: "State machine tests in tests/socialPublisher.test.ts"
  tier_3_ui_integration_and_visual:
    - test_name: "100% Light Theme Contrast & Legibility"
      metric: "Contrast ratio >= 14:1 for text-slate-900 on #ffffff / #f8fafc; zero white-on-white text"
      harness: "Kimi WebBridge real browser snapshot and CSS property inspection"
    - test_name: "Interactive End-to-End User Flow"
      metric: "User can switch tabs, preview highlight, open 9:16 modal, trigger simulated publish, and open Clip Studio"
      harness: "Kimi WebBridge browser click and screenshot verification"
  tier_4_qa_and_stride_security:
    - test_name: "Zero Real Social Network Upload Airgap Guard"
      metric: "Zero external HTTP requests to Instagram/YouTube/TikTok APIs during publish simulation"
      harness: "Mock interceptor testing verifying no external network socket creation"
    - test_name: "XSS & Input Sanitization Guard"
      metric: "Custom VOD paths and chat logs sanitized against injection and path traversal"
      harness: "Adversarial test vectors in tests/security.test.ts"
```
