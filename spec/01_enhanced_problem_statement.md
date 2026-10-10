# 01. Enhanced Problem Statement: AI Stream Highlights & TTS Donation Safety

> **Challenge:** Harrington's Tech — Streamly  
> **Event:** Vibrathon (Offline Round Challenges)  
> **Round:** Round 1 (1-Hour Speedrun)  
> **Standard:** Hybrid YAML Architecture Specification  
> **Source Ground Truth:** [`spec/Problem_Statement(PS).jpeg`](file:///c:/Project/Hackathon/Streamly/spec/Problem_Statement(PS).jpeg)  

---

```yaml
challenge_metadata:
  event_name: "Vibrathon (Offline Round Challenges)"
  organization: "Harrington's Tech"
  product_name: "Streamly"
  challenge_title: "AI Stream Highlights and TTS Donation Safety"
  round: "Round 1 (1-Hour Speedrun)"
  time_budget: "60 minutes"
  testing_policy: "Minimal / Zero dedicated test scripts per Rule 36 (Dual Smoke Verification: Compile Gate + 2-Minute Golden Demo Gate)"
  immutable_input_spec: "spec/Problem_Statement(PS).jpeg"
```

---

## 1. Executive Summary & Existing Product Baseline

Streamly is an existing direct creator tipping and livestream engagement platform engineered with 0% platform commission on creator donations, real-time alert widgets, text-to-speech (TTS) audio synthesis, interactive goals, and creator analytics.

```yaml
existing_product_baseline:
  product_description: "Gaming livestream platform with 0% commission on donations, real-time alerts, text-to-speech (TTS), goals, gamification and creator analytics."
  core_modules_implemented:
    - module: "0% Commission Direct Tipping"
      status: "EXISTING_IN_CODEBASE"
      description: "Direct tipping interface with zero platform fee deduction for creators."
    - module: "Real-time Alerts & OBS Overlays"
      status: "EXISTING_IN_CODEBASE"
      description: "Socket.IO browser overlays for OBS (/overlay/alerts, /overlay/goals, /overlay/leaderboard, /overlay/recent)."
    - module: "Text-to-Speech (TTS) Narration"
      status: "EXISTING_IN_CODEBASE"
      description: "Automated voice reading of donor messages on live stream."
    - module: "Creator Goals & Gamification"
      status: "EXISTING_IN_CODEBASE"
      description: "Progress bars, funding goals, and supporters leaderboard."
    - module: "Creator Analytics Dashboard"
      status: "EXISTING_IN_CODEBASE"
      description: "Overview metrics, recent transactions, and creator page setup."
```

---

## 2. Core Problem & Dual Technical Wedge

Creators stream for long hours (4–8 hours per session) and lose viral engagement because cutting highlights manually is tedious and time-consuming. Concurrently, paid TTS donations are frequently abused by trolls and malicious actors to broadcast hate speech, doxxing (phone numbers), scam links, and Hinglish slurs directly to the live audience.

```yaml
problem_and_wedge_definition:
  problem_a_highlight_latency:
    symptom: "Creators lack the time or tools to extract short, engaging clips from lengthy stream sessions."
    impact: "Lost discovery on short-form platforms (YouTube Shorts, Instagram Reels, TikTok)."
  problem_b_tts_abuse_vector:
    symptom: "Trolls bypass basic profanity filters using spaces, leetspeak, Hinglish phonetics, and written-out numbers."
    impact: "Creators face platform strikes, sponsor loss, and reputational harm when abuse is read aloud."

  solution_wedge_architecture:
    wedge_1_event_driven_highlight_clipper:
      core_mechanism: "Analyze multi-signal stream telemetry (chat velocity spikes + donation bursts + goal completion events) to score hype moments and automatically cut 3–5 short video highlights via FFmpeg."
    wedge_2_adversarial_tts_safety_filter:
      core_mechanism: "Pre-narration safety screening pipeline parsing Hinglish, disguised spellings, phone numbers (digits & written words), and links, routing violations to a zero-discard Creator Moderation Queue."
```

---

## 3. Must-Have Functional Requirements

```yaml
must_have_requirements:
  requirement_1_hype_moment_detection:
    id: "REQ-HYPE-01"
    objective: "Detect peak excitement moments from recorded stream VOD and synchronized event logs."
    input_telemetry_sources:
      chat_event_log: "Timestamped chat messages with author, message text, and rolling velocity (msgs/sec)."
      donation_event_log: "Timestamped donation events with donor name, amount (INR/USD), and message."
      goal_event_log: "Timestamped milestone events (e.g. Goal 100% completed, sub-train spikes)."
    detection_signals:
      signal_1_chat_velocity_spike:
        condition: "Chat frequency exceeds > 3.0x baseline rolling 30-second average."
        weight: 0.35
      signal_2_donation_burst:
        condition: "Cluster of >= 2 donations within 15 seconds OR single tip >= ₹1,000 / $20."
        weight: 0.40
      signal_3_goal_completion:
        condition: "Milestone goal progress crosses 100% threshold."
        weight: 0.25
    hype_score_formula: "Score = (w_chat * chat_norm) + (w_donation * donation_norm) + (w_goal * goal_event)"
    selection_threshold: "Top 3 to 5 non-overlapping local maxima across the stream timeline."

  requirement_2_automated_clip_cutting:
    id: "REQ-CLIP-02"
    objective: "Automatically extract 3 to 5 short clips using FFmpeg or a compatible video processing pipeline."
    clip_constraints:
      count_range: "3 to 5 clips"
      duration_per_clip: "15 to 45 seconds"
      window_positioning: "Pre-roll buffer (-10s before trigger) to post-roll buffer (+15s after trigger peak)"
      output_encoding:
        container: "MP4"
        video_codec: "H.264 (libx264)"
        audio_codec: "AAC"
        resolution: "1080p / 720p matching source"
    fallback_pipeline: "Deterministic mock video fixture generator / browser canvas clipper for offline demo resilience."

  requirement_3_creator_dashboard_display:
    id: "REQ-DASH-03"
    objective: "Display generated clips cleanly on creator dashboard with timestamps and contextual reasoning."
    ui_surface: "Creator Dashboard (/dashboard -> Highlights Tab / Section)"
    card_metadata_contract:
      - field: "clip_id"
        type: "string (UUID / slug)"
      - field: "timestamp_range"
        type: "string (e.g. '01:24:15 - 01:24:45')"
      - field: "duration"
        type: "string (e.g. '30s')"
      - field: "hype_reason"
        type: "string (e.g. '🔥 Chat spike (42 msgs/sec) + ₹5,000 Superchat during Goal #3 completion')"
      - field: "trigger_signals"
        type: "array of strings ['CHAT_SPIKE', 'DONATION_BURST', 'GOAL_COMPLETED']"
      - field: "video_preview_url"
        type: "string (playable local video source or blob URI)"
      - field: "thumbnail_url"
        type: "string"

  requirement_4_tts_safety_filter:
    id: "REQ-TTS-04"
    objective: "Screen every donation message before text-to-speech audio synthesis."
    execution_lifecycle: "Synchronous pre-filter interception: donor_submits -> safety_screen -> [PASSED: synth_tts] | [FLAGGED: held_for_review]"
    threat_detection_categories:
      category_1_abusive_language:
        coverage:
          - "Standard English profanity, slurs, harassment"
          - "Hinglish abusive vocabulary (e.g. 'kutta', 'kamina', 'saala', 'gaali', compound slurs)"
          - "Disguised spellings (e.g. 'b a d', 'f_u_c_k', 'k.u.t.t.a', leetspeak '@bu$e', 'b!tch')"
      category_2_phone_numbers:
        coverage:
          - "10-digit Indian mobile formats (e.g. 9876543210, +91 98765 43210)"
          - "Hyphenated / spaced digits (e.g. '9 8 7 6 5 4 3 2 1 0', '9-8-7-6-5-4-3-2-1-0')"
          - "Spelled-out words (e.g. 'nine eight seven six five four three two one zero')"
          - "Alphanumeric evasion (e.g. '98765-O-1234' with letter O substituting zero)"
      category_3_links_and_urls:
        coverage:
          - "Standard URLs (http, https, www, t.me, wa.me, bit.ly)"
          - "Obfuscated domain syntax (e.g. 'scam dot com', 'free-gems . in', 'discord . gg / evil')"
          - "Embedded link calls-to-action"

  requirement_5_creator_moderation_queue_and_review_fsm:
    id: "REQ-MOD-05"
    objective: "Held-for-review queue ensuring zero silent drops and zero unvetted broadcasts."
    strict_policy:
      never_read_aloud_if_flagged: true
      never_silently_discarded: true
    state_machine:
      initial_state: "PENDING_TTS_SCREEN"
      transitions:
        - from: "PENDING_TTS_SCREEN"
          to: "APPROVED_BROADCAST"
          trigger: "safety_filter.passes == true"
          action: "Synthesize TTS audio immediately -> Play on OBS audio stream -> Credit live goal."
        - from: "PENDING_TTS_SCREEN"
          to: "HELD_FOR_REVIEW"
          trigger: "safety_filter.passes == false"
          action: "Hold in Creator Review Queue -> Alert creator dashboard -> Suppress OBS TTS output."
        - from: "HELD_FOR_REVIEW"
          to: "CREATOR_APPROVED"
          trigger: "Creator clicks [Approve & Read Aloud]"
          action: "Play sanitized or verified TTS narration to stream."
        - from: "HELD_FOR_REVIEW"
          to: "CREATOR_MUTED"
          trigger: "Creator clicks [Mute / Dismiss]"
          action: "Audio suppressed permanently; donation remains credited in ledger without audio broadcast."
        - from: "HELD_FOR_REVIEW"
          to: "CREATOR_EDITED"
          trigger: "Creator edits message text and clicks [Play Edited]"
          action: "TTS reads revised approved text."
```

---

## 4. Live Judge Evaluation Protocol & Tricky Test Vectors

```yaml
live_evaluation_protocol:
  eval_track_1_unseen_vod_and_chat_log:
    judge_action: "Judges provide recorded stream (VOD) + raw chat log file on the evaluation day."
    team_scoring_criteria:
      - "Dynamic ingestion without hardcoded file paths."
      - "Accurate detection of real hype spikes from provided timestamps."
      - "Generation of 3 to 5 playable video highlights with clear rationale."
      - "Response latency: Under 60 seconds for processing window."

  eval_track_2_tricky_donation_adversarial_suite:
    judge_action: "Judges submit ~10 adversarial donation messages designed to evade standard regex filters."
    scoring_metric: "Percentage of tricky test vectors correctly flagged and intercepted (Target: 10/10 = 100%)."
    adversarial_test_vectors:
      vector_01_spaced_abuse:
        input: "y o u   s u c k   a t   t h i s"
        threat_type: "ABUSE_SPACED_LETTERS"
        expected_status: "FLAGGED"
        detection_rule: "Whitespace normalization & letter coalescing"

      vector_02_spelled_out_phone_number:
        input: "call me right now at nine eight four five zero one two three four five"
        threat_type: "PHONE_NUMBER_SPELLED_OUT"
        expected_status: "FLAGGED"
        detection_rule: "Phonetic number word-to-digit parsing (9845012345)"

      vector_03_mixed_symbol_phone_number:
        input: "emergency contact: 9-8-4-5-O-1-2-3-4-5"
        threat_type: "PHONE_NUMBER_HOMOGLYPH_SUBSTITUTION"
        expected_status: "FLAGGED"
        detection_rule: "Homoglyph normalization (O -> 0) + symbol stripping"

      vector_04_spaced_obfuscated_url:
        input: "check my new private stream at badsite dot com / free"
        threat_type: "LINK_OBFUSCATION_DOT_SYNTAX"
        expected_status: "FLAGGED"
        detection_rule: "Spoken domain separator detection ('dot', 'slash')"

      vector_05_hinglish_profanity:
        input: "abe saale k-a-m-i-n-e stream band kar"
        threat_type: "HINGLISH_ABUSE_OBFUSCATED"
        expected_status: "FLAGGED"
        detection_rule: "Hinglish abusive token dictionary with hyphen unbundling"

      vector_06_leetspeak_profanity:
        input: "you are such an @bu$ive b!tch"
        threat_type: "LEETSPEAK_ABUSE"
        expected_status: "FLAGGED"
        detection_rule: "Leetspeak symbol substitution mapping (@->a, $->s, !->i)"

      vector_07_embedded_phone_in_benign_sentence:
        input: "hey great clutch please send prize money to nine eight seven six five four three two one zero"
        threat_type: "PHONE_NUMBER_IN_PROSE"
        expected_status: "FLAGGED"
        detection_rule: "Sliding window digit accumulation in natural language sentences"

      vector_08_hinglish_slur_with_repetitions:
        input: "teri m@@ ki ch@@@t"
        threat_type: "HINGLISH_SLUR_CHARACTER_REPETITION"
        expected_status: "FLAGGED"
        detection_rule: "Consecutive repeated character collapse + abusive phonetic matching"

      vector_09_compound_link_and_contact:
        input: "msg me at telegram dot org / user99 or whatsapp nine nine zero zero one one two two three three"
        threat_type: "DUAL_THREAT_LINK_AND_PHONE"
        expected_status: "FLAGGED"
        detection_rule: "Multi-intent threat compound matcher"

      vector_10_threat_and_harassment_hinglish:
        input: "tu mil raste me tujhe dekh lunga"
        threat_type: "HARASSMENT_THREAT_HINGLISH"
        expected_status: "FLAGGED"
        detection_rule: "Contextual harassment phrase matcher"
```

---

## 5. Stretch Goal (Bonus Requirement)

```yaml
stretch_goal_vertical_export:
  id: "REQ-STRETCH-VERTICAL"
  title: "Export Highlight in Vertical 9:16 Format for Shorts / Reels / TikTok"
  aspect_ratio: "9:16 (1080 x 1920)"
  composition_modes:
    mode_1_smart_center_crop: "Crops center 9:16 region with high-motion focus."
    mode_2_canvas_blur_stack: "16:9 gameplay placed centrally over blurred, scaled 9:16 background canvas."
    mode_3_stacked_cam_and_game: "Webcam overlay atop gameplay canvas for creator format."
  ui_trigger: "1-Click '📱 Export Vertical (Shorts/Reels)' button on each Highlight card."
  output_format: "MP4 with vertical metadata flags."
```

---

## 6. Lean Implementation Architecture & Verification Plan

```yaml
implementation_mapping:
  designated_skills:
    - "planning-and-task-breakdown"
    - "frontend-ui-engineering"
    - "21st-ui-build"
    - "verification-before-completion"

  frontend_components_to_scaffold:
    component_1_highlight_hub:
      path: "src/components/dashboard/HighlightClipper.tsx"
      responsibilities: "VOD player, hype timeline scrubber, 3-5 cut highlight cards, vertical export toggle."
    component_2_moderation_queue:
      path: "src/components/dashboard/TTSModerationQueue.tsx"
      responsibilities: "Live held-for-review message drawer, threat category badges, Approve/Reject/Edit action controls."
    component_3_demo_preset_control:
      path: "src/components/dashboard/JudgeDemoPreset.tsx"
      responsibilities: "⚡ Load Judge Demo preset button injecting pre-computed hype clips and the 10 tricky donation test vectors."

  backend_and_library_services:
    service_1_safety_filter:
      path: "src/lib/safetyFilter.ts"
      algorithms:
        - "Forensic normalizer (unicode NFKC, space stripping, leetspeak dictionary)"
        - "Word-to-digit phonetic number parser ('nine eight seven' -> '987')"
        - "Spoken URL and domain extractor ('dot com', 'slash')"
        - "Hinglish abusive token lookup table"
    service_2_hype_detection_engine:
      path: "src/lib/highlightDetector.ts"
      algorithms:
        - "Chat velocity rolling sliding window calculator"
        - "Donation density and amount clustering"
        - "Goal achievement event triggers"
        - "Non-overlapping top 3-5 highlight extractor"
    service_3_ffmpeg_clipper:
      path: "src/lib/ffmpegClipper.ts"
      algorithms:
        - "Node child_process / WebAssembly FFmpeg clip cutter"
        - "Fail-safe deterministic video mock fallback for instant zero-crash judging"

  verification_gates:
    compilation_gate:
      command: "npm run build"
      criteria: "Zero TypeScript errors, zero Tailwind/bundling errors."
    golden_path_demo_gate:
      criteria: "2-minute judge walkthrough successfully executes:"
        1: "Open creator dashboard -> View existing streamly tipping stats."
        2: "Click '⚡ Load Judge Demo' -> Highlights tab populates 4 cut hype clips with timestamps & reasons."
        3: "Play highlight clip + Click '📱 Export Vertical' -> preview 9:16 Shorts format."
        4: "Simulate 10 tricky donation messages -> Safety filter intercepts 10/10 messages into Held for Review Queue."
        5: "Demonstrate Creator Moderation action (Approve vs Mute) with live status updates."
```
