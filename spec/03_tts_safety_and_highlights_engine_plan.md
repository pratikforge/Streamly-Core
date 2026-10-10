# 03. Implementation Plan: Backend TTS Donation Safety & AI Stream Highlight Clipper

> **Project:** Streamly (Harrington's Tech — Vibrathon Round 1)  
> **Target:** 100% Backend Engine Implementation (Zero Frontend Modifications)  
> **Constraints:** Do NOT touch frontend files (`Streamly_demo/public/*`). Focus exclusively on backend safety filter, FFmpeg clipper, API contracts, and smoke verification.  
> **Verification Framework:** Smoke Verification Invariant (Rule 31) + 10/10 Adversarial Judge Test Vectors Gate.

---

```yaml
plan_metadata:
  target_duration_minutes: 30
  strategy: "Robust modular backend engine in Streamly_demo with zero frontend changes"
  designated_skills:
    - "planning-and-task-breakdown"
    - "security-and-hardening"
    - "api-and-interface-design"
    - "test-driven-development"
    - "verification-before-completion"
    - "code-simplification"
    - "graphify"
  guardrail_declarations:
    harmful_command_boundaries: "Affirm zero destructive commands (rm -rf, format, DROP TABLE per Rule 32)."
    vcs_and_git_isolation: "Affirm that all modifications remain strictly in local working directory until explicit user commit instruction (Rule 24)."
    golden_path_verification: "Affirm verification via automated test suites and 10/10 judge test vectors."
```

---

## 1. Architecture & Component Blueprint

```
┌────────────────────────────────────────────────────────────────────────┐
│                   STREAMLY BACKEND ENGINE (server.js)                  │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  [Donation Ingestion] ──────► [safety-filter.js]                       │
│  POST /api/tipping/create-intent   │                                   │
│                                    ├──► IF CLEAN: Status = APPROVED    │
│                                    │    └── Broadcast ALERT (TTS ON)   │
│                                    │                                   │
│                                    └──► IF FLAGGED: PENDING_MODERATION │
│                                         ├── Hold in creator queue      │
│                                         └── Mute TTS / OBS Alert       │
│                                                                        │
│  [AI Stream Clipper] ───────► [highlight-clipper.js]                   │
│  POST /api/highlights/process      │                                   │
│  POST /api/highlights/cut          ├── Multi-signal Hype Engine        │
│                                    │   (Chat velocity + Tips + Goals)  │
│                                    ├── FFmpeg 9.0 CLI Subprocess       │
│                                    │   (16:9 Cuts + 9:16 Vertical)     │
│                                    └── Auto-generate metadata & reasons│
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Milestones & Task Breakdown

### Milestone 1: TTS Donation Safety & Sanitisation Engine (`Streamly_demo/safety-filter.js`)
- **Designated Skill:** `security-and-hardening`
- **Scope:**
  - Build comprehensive normalization pipeline:
    1. Unicode homoglyphs and zero-width spaces removal (`\u200b`, etc.).
    2. Character de-spacing for obfuscated words (`f u c k` -> `fuck`, `k u t t a` -> `kutta`).
    3. Leetspeak mapping (`@`->`a`, `0`->`o`, `!`->`i`, `$`->`s`, `ph`->`f`, `3`->`e`, `7`->`t`).
    4. Repeated character reduction (`kuttiyyaaaaaa` -> `kutiya`).
    5. Punctuation stripping (`b.e.h.e.n.c.h.o.d` -> `behenchod`).
  - Word-to-number normalizer:
    - English number words (`nine eight seven...` -> `987...`)
    - Hindi number words (`nau aath saat...` -> `987...`)
  - Phone number leak detection:
    - 10-digit Indian mobile numbers (starts with 6/7/8/9)
    - International format (`+91...`)
    - Obfuscated phone patterns (spaces, dashes, words).
  - Obfuscated URL & link detection:
    - Standard protocols (`http://`, `https://`)
    - Dot evasion (`[dot]`, `(dot)`, ` dot `, ` . ` followed by top TLDs).
    - Known shorteners (`bit.ly`, `discord.gg`, etc.).
  - Hinglish & Hindi profanity / hate speech / abuse lexicon:
    - Curated list covering major Indian abusive slang, Romanized Hindi, and Devanagari script.
  - Evaluation return signature:
    `{ isClean, flag, reason, score, normalizedText }`

### Milestone 2: AI Stream Highlights & FFmpeg Clipper Engine (`Streamly_demo/highlight-clipper.js`)
- **Designated Skill:** `api-and-interface-design`
- **Scope:**
  - Ingestion of chat event logs, donation events, and goal completions.
  - Multi-signal rolling window scoring algorithm:
    - Chat message velocity (spikes / second)
    - Chat hype tokens ("W", "POG", "CLUTCH", "OMG", "GG", "OP", "🔥")
    - Tip burst rate (sum of donations within window)
    - Goal completion events
  - Top 3–5 non-overlapping hype windows identification.
  - FFmpeg integration:
    - Horizontal 16:9 MP4 clipping (`-ss [start] -to [end] -i [video] -c:v libx264 -c:a aac`)
    - Vertical 9:16 Shorts/Reels transformation via crop filter (`crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920`)
    - Fallback video fixture shield ensuring zero crashes if input file is missing.

### Milestone 3: Server Integration & API Contracts (`Streamly_demo/server.js`)
- **Designated Skill:** `api-and-interface-design`
- **Scope:**
  - Wire `safetyFilter.evaluate()` into `POST /api/tipping/create-intent`.
    - If clean: `status = 'APPROVED'`, emit `ALERT` to OBS overlay.
    - If flagged: `status = 'PENDING_MODERATION'`, store in queue, do NOT emit `ALERT` to OBS overlay.
  - Wire `POST /api/highlights/cut` and `POST /api/highlights/process`.
  - Add `POST /api/safety/screen` for live screening.
  - Add `GET /api/moderation/audit-vectors` running all 10 judge vectors in real-time.
  - Support `/wp-admin/admin-ajax.php` compatibility endpoint for moderation desk actions.

### Milestone 4: Smoke Verification & Graphify Update
- **Designated Skill:** `verification-before-completion`, `graphify`
- **Scope:**
  - Build automated test suite `Streamly_demo/test-safety.js` testing all 10 judge vectors.
  - Verify 10/10 PASS rate.
  - Build automated test suite `Streamly_demo/test-clipper.js` testing highlight detection and FFmpeg clipping.
  - Execute smoke verification across all endpoints.
  - Update Graphify knowledge graph (`graphify update .`).
