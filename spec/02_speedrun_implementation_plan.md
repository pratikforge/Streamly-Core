# 02. Speedrun Implementation Plan: AI Stream Highlights & TTS Donation Safety

> **Project:** Streamly (Harrington's Tech — Vibrathon Round 1)  
> **Duration Target:** 1-Hour Hackathon Speedrun  
> **Verification Framework:** Rule 36 Smoke Verification Invariant (Clean Compilation + 2-Minute Golden Demo Gate)  
> **Anti-Generic Design Standard:** Strict adherence to Anti-Generic AI Design Codex (no colored status dots, no fake badges, high contrast)  

---

```yaml
plan_metadata:
  target_duration_minutes: 60
  strategy: "Lean monolithic speedrun with direct FFmpeg clipping & client/edge TTS screening"
  designated_skills:
    - "planning-and-task-breakdown"
    - "frontend-ui-engineering"
    - "21st-ui-build"
    - "code-review-and-quality"
    - "verification-before-completion"
  guardrail_declarations:
    harmful_command_boundaries: "Affirm zero destructive commands (rm -rf, format, DROP TABLE per Rule 32)."
    vcs_and_git_isolation: "Affirm that all modifications remain in local working directory until explicit user commit instruction (Rule 24)."
    golden_path_verification: "Affirm verification via compilation gate (npm run build) and 2-minute judge walkthrough."
```

---

## 1. System Architecture Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CREATOR DASHBOARD (/dashboard)                  │
│                                                                        │
│   ┌────────────────────────────────┐  ┌────────────────────────────┐   │
│   │   AI Stream Highlights Tab     │  │  TTS Moderation Queue Tab  │   │
│   │  - Unseen VOD / Chat Ingestion │  │  - Real-time Screened Feed │   │
│   │  - 3-5 Hype Clips Player       │  │  - 10 Tricky Vectors Suite │   │
│   │  - 📱 9:16 Shorts Export       │  │  - Approve / Mute / Edit   │   │
│   │  - "⚡ Load Demo VOD" Preset   │  │  - Native Speech Synthesis │   │
│   └───────────────┬────────────────┘  └─────────────┬──────────────┘   │
└───────────────────┼─────────────────────────────────┼──────────────────┘
                    │                                 │
     (POST /api/highlights/cut)          (Synchronous Pre-Filter)
                    ▼                                 ▼
┌───────────────────────────────────┐ ┌──────────────────────────────────┐
│        FFmpeg Video Clipper       │ │     TTS Safety Filter Engine     │
│   - Local FFmpeg CLI wrapper      │ │  - Unicode & Leetspeak Normalizer│
│   - Time-range extraction (-ss/-t)│ │  - Phonetic Spelled Number Parser│
│   - 9:16 Aspect crop filter       │ │  - Obfuscated URL & Link Matcher │
│   - Fallback video fixture shield │ │  - Hinglish Profanity Lexicon    │
└───────────────────────────────────┘ └──────────────────────────────────┘
```

---

## 2. Milestone Breakdown & Parallel Workstreams

```yaml
speedrun_milestones:
  milestone_1_tts_safety_filter_and_review_queue:
    allocated_time_minutes: 20
    designated_skills:
      - "frontend-ui-engineering"
      - "api-and-interface-design"
    tasks:
      - task_1_1: "Implement src/lib/safetyFilter.ts with full normalization (leetspeak, spaced characters, homoglyphs, spoken numbers, URLs, and Hinglish dictionary)."
      - task_1_2: "Build src/mock/judgeTestVectors.ts containing the 10 adversarial judge test vectors."
      - task_1_3: "Implement src/store/ttsModerationStore.ts managing Held for Review queue state and browser Web Speech synthesis integration."
      - task_1_4: "Build src/components/dashboard/TTSModerationDrawer.tsx with clean high-contrast review cards, action buttons (Approve, Mute, Edit), and a 1-click '🧪 Run 10 Tricky Judge Tests' evaluation panel."

  milestone_2_ai_stream_highlights_and_ffmpeg_clipper:
    allocated_time_minutes: 25
    designated_skills:
      - "frontend-ui-engineering"
      - "21st-ui-build"
    tasks:
      - task_2_1: "Implement src/lib/highlightDetector.ts to calculate rolling chat speed spikes, donation bursts, and goal milestones, extracting top 3-5 non-overlapping hype windows."
      - task_2_2: "Build src/app/api/highlights/cut/route.ts invoking system ffmpeg to cut MP4 clips (and 9:16 vertical crop) with instant fail-safe fallback to public/video/bg.mp4."
      - task_2_3: "Build src/mock/sampleStreamEvents.ts providing pre-synchronized VOD timestamps, chat logs, and donation spikes for instant judge demonstration."
      - task_2_4: "Build src/components/dashboard/HighlightSection.tsx with video preview, timestamp list, hype rationale badges, file dropzone for judge VOD, and vertical export toggle."

  milestone_3_integration_dashboard_wiring_and_demo_preset:
    allocated_time_minutes: 10
    designated_skills:
      - "frontend-ui-engineering"
      - "code-review-and-quality"
    tasks:
      - task_3_1: "Embed HighlightSection and TTSModerationDrawer seamlessly into src/app/dashboard/page.tsx."
      - task_3_2: "Embed prominent '⚡ Load Judge Demo' preset button at the top of the dashboard to hydrate both modules instantly without manual file uploads."

  milestone_4_smoke_verification_and_dead_code_sweep:
    allocated_time_minutes: 5
    designated_skills:
      - "code-simplification"
      - "verification-before-completion"
    tasks:
      - task_4_1: "Run Dead Code Sweep (strip unused imports, orphaned types, leftover logs)."
      - task_4_2: "Execute Compilation Gate (npm run build) to ensure zero syntax or TypeScript errors."
      - task_4_3: "Verify 2-minute golden demo path and update Graphify knowledge graph (graphify update .)."
```

---

## 3. Verification & Acceptance Criteria

```yaml
verification_criteria:
  compilation_gate:
    command: "npm run build"
    success_condition: "Exit code 0, cleanly built Next.js App Router bundle."
  golden_demo_path_gate:
    step_1: "Open http://localhost:3000/dashboard -> View existing 0% tipping metrics."
    step_2: "Click '⚡ Load Judge Demo' -> Dashboard auto-populates 4 detected hype clips."
    step_3: "Click 'Play' on Highlight Clip #1 -> Video plays with timestamp range and selection reasoning."
    step_4: "Click '📱 Export 9:16 Shorts' -> Clip renders in vertical Shorts format."
    step_5: "Click '🧪 Run 10 Tricky Judge Tests' -> All 10 tricky messages are analyzed."
    step_6: "Verify 10/10 messages are correctly intercepted into the Held for Review Queue."
    step_7: "Click 'Approve & Read' on one item -> Native browser TTS audio speaks the approved message."
    step_8: "Click 'Mute / Dismiss' on another item -> Suppressed without audio."
```
