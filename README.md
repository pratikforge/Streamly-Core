<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/streamly-mark-light.png" />
  <source media="(prefers-color-scheme: light)" srcset="public/brand/streamly-mark-dark.png" />
  <img alt="Streamly" src="public/brand/streamly-mark-dark.png" width="52" />
</picture>

# Streamly

Direct 0% commission UPI tipping, AI chat moderation, automated 9:16 vertical highlight clipping, and OBS overlays for livestream creators.

Live App: https://streamly-amber.vercel.app

---

## Core Capabilities

| Capability | Summary |
| --- | --- |
| **Direct UPI Tipping & Preview** | 0% commission creator tipping at `/tip/[slug]` with QR codes, UPI intents, and a live desktop/mobile audience preview inside the studio. |
| **AI Chat Monitoring & Censoring** | Real-time redaction of profanity, leetspeak, Hinglish abuse, phone numbers, and spam links via `/api/moderation`, with optional Gemini semantic escalation. |
| **9:16 Vertical Highlight Clipper** | Automated highlight detection and FFmpeg 1080x1920 reel rendering with facecam split/fill/fit cropping and synced captions. |
| **OBS Broadcast Overlays** | Transparent browser-source widgets for live tip alerts, stream goals, leaderboards, and recent activity. |

---

## Architecture & Flows

### Platform Overview

End-to-end routing across audience tipping, creator studio controls, and media processing.

```mermaid
flowchart LR
  subgraph Clients
    Audience["Audience (/tip/[slug])"]
    Studio["Creator Studio (/dashboard)"]
    ClipUI["Clip Studio (/clip)"]
  end

  subgraph Core Engines
    Mod["AI Moderation (/api/moderation)"]
    Tip["UPI & QR Engine (/api/tipping, /api/qr)"]
    Clip["9:16 Clipper (/api/highlights/*)"]
  end

  subgraph Outputs
    Bank["Creator Bank (0% Fee)"]
    OBS["OBS Overlays (/overlay/*)"]
    Reel["1080x1920 Vertical Reel"]
  end

  Audience --> Mod
  Audience --> Tip
  Studio --> Mod
  Studio --> Tip
  Studio --> Clip
  ClipUI --> Clip

  Tip --> Bank
  Tip --> OBS
  Mod --> OBS
  Clip --> Reel
```

### Tipping & AI Moderation Flow

Messages are sanitized before entering the stream alert and OBS overlay pipeline.

```mermaid
sequenceDiagram
  participant Viewer
  participant TipPage as Tipping Page
  participant ModAPI as Moderation API
  participant UPI as Direct UPI / Webhook
  participant OBS as OBS Overlay

  Viewer->>TipPage: Enter tip amount and message
  TipPage->>ModAPI: POST /api/moderation
  ModAPI-->>TipPage: Censored text and safety decision
  Viewer->>UPI: Pay directly via UPI QR or intent (0% fee)
  UPI->>OBS: Signed webhook triggers live alert event
  OBS-->>Viewer: Render tip alert and moderated message on stream
```

### 9:16 Vertical Highlight Pipeline

Automated peak detection, facecam framing, and vertical reel export.

```mermaid
flowchart LR
  A["Stream or VOD Upload (/api/stream/upload-vod)"] --> B["Highlight Detection (/api/highlights/analyze)"]
  B --> C["Facecam Crop & Layout (split, fill, fit)"]
  C --> D["FFmpeg 1080x1920 + Captions (/api/highlights/cut)"]
  D --> E["Ready-to-Post Vertical Reel"]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS, Radix UI, Framer Motion, bespoke monochrome SVG icons |
| **State & Validation** | Zustand, TanStack Query, Zod |
| **AI & Media** | Google GenAI SDK (`gemini-flash-latest`), FFmpeg & FFprobe |
| **Testing & Hosting** | Vitest, Happy DOM, Vercel |

---

## Quick Start

Requires Node.js 20+. Local video clipping also uses `ffmpeg` and `ffprobe` on `PATH`.

```bash
npm install
npm run dev
npm test
npm run build
```

---

## Configuration

Core moderation, tipping preview, and local clipping run without API keys via deterministic fallbacks.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` (Optional) | Enables Gemini semantic moderation escalation and AI highlight ranking. |
| `PAYMENT_WEBHOOK_SECRET` (Optional) | Verifies signed payment webhook payloads at `/api/webhooks/payment`. |
| Social tokens (`YOUTUBE_ACCESS_TOKEN`, `INSTAGRAM_ACCESS_TOKEN`, `TIKTOK_ACCESS_TOKEN`, `BLUESKY_APP_PASSWORD`) (Optional) | Enables direct social publishing from the clip studio. |

---

## Key Routes & Docs

| Resource | Purpose |
| --- | --- |
| `/`, `/about`, `/login` | Landing page, platform overview, and creator sign-in |
| `/dashboard` | Creator studio for alerts, moderation, clipper, and tipping preview |
| `/clip` | Standalone 9:16 vertical highlight clipper workspace |
| `/tip/[slug]` | Audience tipping page with live moderated chat and UPI QR |
| `/overlay/alerts/[creatorId]` | Transparent OBS browser-source alert overlay |
| [`DESIGN.md`](DESIGN.md) | Monochrome design tokens and typography specification |
| [`spec/ARCHITECTURE.md`](spec/ARCHITECTURE.md) | System architecture and payment lifecycle |
| [`spec/CAADP_MASTER_REDESIGN_AND_CORE_ENGINES_PLAN.md`](spec/CAADP_MASTER_REDESIGN_AND_CORE_ENGINES_PLAN.md) | Core engine and monochrome redesign specification |

---

## License

Private and proprietary, Streamly.
