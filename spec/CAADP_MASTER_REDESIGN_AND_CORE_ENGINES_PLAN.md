# CAADP v3 Master Plan: Monochrome Obsidian Redesign & Core Engines

> **Status:** Active Execution (`integration/caadp-v3`)
> **Architecture Tier:** Tier 3 (Multi-File Feature & Design System Overhaul)
> **Design Contract:** [DESIGN.md](../DESIGN.md)
> **Shared Contracts:** [src/types/caadpContracts.ts](../src/types/caadpContracts.ts)

---

## 1. Master Plan Contract

```yaml
master_plan_contract:
  metadata:
    title: "Streamly Monochrome Obsidian Redesign & Core Engines (Moderation, VOD/Clip Export, Tipping Preview)"
    profile: "BROWNFIELD_FEATURE"
    objective: "Deliver a zero-gradient, 3-tier monochrome Obsidian/Pure-White UI overhaul alongside hardened Moderation, VOD-to-Shorts Clip Export, and Tipping Preview engines with full 4-tier TDD coverage."
    target_files:
      - "DESIGN.md"
      - "src/app/layout.tsx"
      - "tailwind.config.ts"
      - "src/app/globals.css"
      - "src/components/brand/StreamlyBrandLogo.tsx"
      - "src/types/caadpContracts.ts"
      - "src/app/dashboard/**"
      - "src/components/dashboard/**"
      - "src/app/api/moderation/**"
      - "src/app/api/clips/**"
      - "src/lib/moderation/**"
      - "src/lib/clips/**"
      - "tests/**"
  safety_and_reversibility:
    security_and_design_check: "Enforce STRIDE boundaries (XSS/TTS injection sanitization, strict path-traversal guards on VOD/clip exports, zero hardcoded secrets, Zod schema validation) and locked 3-tier monochrome DESIGN.md tokens with WCAG 2.2 AA contrast and zero lucide-react/gradients/slop."
    reversibility_rollback: "git checkout main && git branch -d integration/caadp-v3"
  milestones:
    - id: "M1_Stage0_Design_Foundation_And_Contracts"
      objective: "Lock DESIGN.md monochrome Obsidian/Pure-White tokens, load Michroma/Space Grotesk/JetBrains Mono in layout.tsx, purge gradients/chromatic tokens in tailwind.config.ts & globals.css, redesign StreamlyBrandLogo.tsx, and author shared DTOs in src/types/caadpContracts.ts."
      tdd_4tier_matrix:
        type_1_complexity: "O(1) CSS token resolution via CSS custom properties; zero runtime JS theme calculation overhead."
        type_2_logic: "Verify DTO type contracts, FacecamPosition union completeness, and theme initialization script fallback to dark obsidian."
        type_3_integration: "Validate anti_slop_linter.py, objective_issue_linter.py, and secret_and_supply_chain_guard.py pass with 0 violations on all Stage-0 files."
        type_4_security: "Ensure zero inline unescaped user input in layout theme script, zero external untrusted font CDNs (next/font/google self-hosted), and zero secret patterns."
      post_code_sweep: "Remove legacy purple/indigo/slate CSS bridges, unused gradient IDs, and verify .obs-overlay-canvas transparency remains intact."

    - id: "M2_Moderation_And_TTS_Guard_Engine"
      objective: "Implement deterministic + configurable ModerationPolicy engine (profanity/slur/link/spam filtering, span redaction, audit log entries) for live chat and tipping TTS."
      tdd_4tier_matrix:
        type_1_complexity: "O(N) single-pass or bounded-pattern scan over bounded message length (<= 500 chars) with ReDoS-safe regexes."
        type_2_logic: "Unit test ModerationMode (strict/balanced/permissive/off), ModerationAction (allow/censor/hold/block), span offsets, and policy overrides."
        type_3_integration: "API + Dashboard moderation drawer integration: submit tip/chat message -> verify censored spans, log entry persistence, and #DC2626/#EF4444 danger border rendering."
        type_4_security: "STRIDE Tampering/Spoofing: strip HTML/script tags, control characters, and TTS SSML/prompt injection payloads before alert broadcast."
      post_code_sweep: "Remove any temporary test fixtures, unused helpers, or console debug logs."

    - id: "M3_VOD_Highlight_And_Clip_Export_Pipeline"
      objective: "Implement UploadedVodItem ingestion, HighlightCandidate scoring, and 9:16 vertical ClipExportRequest/ClipExportResult pipeline with FacecamPosition compositing."
      tdd_4tier_matrix:
        type_1_complexity: "Bounded clip duration windows and O(K log K) highlight candidate ranking by hype/chat velocity score."
        type_2_logic: "Unit test FacecamPosition ('top-right' | 'bottom-right' | 'top-left' | 'bottom-left' | 'none'), timestamp bounds (startSec < endSec), and aspect-ratio crop math."
        type_3_integration: "End-to-end VOD upload -> highlight detection -> clip export request -> status polling -> downloadable vertical MP4 result."
        type_4_security: "STRIDE Elevation/Tampering: canonicalize file paths against upload root (prevent ../ traversal), validate MIME/magic bytes, and enforce size/duration caps."
      post_code_sweep: "Prune orphaned temp clip artifacts and verify unused imports are removed."

    - id: "M4_Monochrome_Obsidian_UI_And_Tipping_Preview"
      objective: "Migrate Dashboard, Tipping Preview (TippingPreviewConfig), and OBS Alertbox surfaces to the locked 3-tier monochrome Obsidian/Pure-White design system with bespoke inline SVGs."
      tdd_4tier_matrix:
        type_1_complexity: "Zero layout thrashing; GPU-composited transitions only; tabular-nums for all live counters and timestamps."
        type_2_logic: "Unit test TippingPreviewConfig state transitions, theme toggle persistence (streamly-theme), and bespoke SVG icon rendering without lucide-react."
        type_3_integration: "Full dashboard navigation, ConnectionsSection, Tipping Preview live update, and OBS overlay transparency verification in dark and light modes."
        type_4_security: "XSS-safe rendering of tipperName and tip message in preview and OBS alertbox; strict CSP-compatible inline SVGs."
      post_code_sweep: "Run anti_slop_linter.py, objective_issue_linter.py, vitest run, and next build to confirm 0 errors."
```

---

## 2. Security & STRIDE Threat Boundaries

| STRIDE Category | Threat Vector | Mitigation & Boundary Contract |
|---|---|---|
| **Spoofing** | Unauthenticated overlay/API requests or forged creator slugs | Validate `creatorSlug` and overlay tokens server-side; never trust client-supplied `creatorId` without session/token verification. |
| **Tampering** | Path traversal (`../`) in `UploadedVodItem` or `ClipExportRequest` file paths | Resolve all media paths via `path.resolve(UPLOAD_ROOT, safeBasename)` and assert `resolved.startsWith(UPLOAD_ROOT + path.sep)`. |
| **Repudiation** | Missing audit trail for blocked/censored tips and moderation actions | Emit structured `ModerationLogEntry` records with ISO-8601 UTC timestamps, matched `ModerationSpan[]`, and `ModerationAction` taken. |
| **Information Disclosure** | Leaking local filesystem paths, stack traces, or API keys in API responses | Return sanitized error codes/messages to clients; keep secrets strictly in `.env` and validate via `secret_and_supply_chain_guard.py`. |
| **Denial of Service** | ReDoS on custom moderation regexes or unbounded VOD/clip processing | Enforce strict input length limits (`<= 500` chars for messages), avoid nested quantifiers in patterns, and cap clip export duration/file size. |
| **Elevation / Injection** | XSS or TTS SSML/prompt injection in viewer tip messages (`TippingPreviewConfig` / OBS Alertbox) | Escape/strip `<script>`, HTML tags, and control sequences in `ModerationResult.sanitizedText`; render with React text nodes (no `dangerouslySetInnerHTML` for user data). |

---

## 3. Deterministic Rollback Procedure

If any milestone introduces unrecoverable regressions or fails verification gates:

```powershell
git checkout main
git branch -d integration/caadp-v3
```

If already committed on `integration/caadp-v3` and a single milestone needs reverting without dropping Stage-0:

```powershell
git revert <milestone-commit-sha>
```
