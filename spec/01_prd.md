# Streamly Enterprise Product Requirements Document (PRD)

This specification defines the functional, operational, and non-functional requirements for Streamly as a production-grade, enterprise-scale livestream highlight extraction, creator monetization, and syndication workstation.

## 1. Executive Product Vision & Core Invariants

```yaml
product_metadata:
  product_name: "Streamly"
  version: "2.0.0-ENTERPRISE"
  lifecycle_status: "ANCHOR_LOCKED"
  classification: "Enterprise Multi-Platform Livestream Workstation"
  core_value_proposition: "Empowers live video creators with sub-minute automated highlight detection, 9:16 vertical video re-framing, zero-commission real-time UPI donations, and direct syndication with enterprise-grade reliability and zero simulated artifacts"

system_invariants:
  zero_fake_data_policy:
    rule: "STRICT_PROHIBITION"
    scope: ["UI_views", "API_responses", "database_records", "client_stores", "sample_seeds"]
    mandate: "All interfaces must display authentic data derived from active stream connections or genuine database records. When no live data exists, the application must render high-contrast, functional empty states with active ingestion controls. Zero fake demo numbers, fake clips, fake currencies, fake buffer bursts, or mock publish URLs are permitted."
  explicit_error_transparency:
    rule: "MANDATORY_ACTIONABLE_FEEDBACK"
    mandate: "Every failure condition (network disconnection, invalid stream URL, missing API credentials, transcoder saturation) must present an explicit error boundary detailing: (1) Root cause, (2) Suggested remediation, (3) Direct action button. Silent dropouts and synthetic success fallbacks are strictly prohibited."
  singular_navigation_source:
    rule: "SIDEBAR_AUTHORITY"
    mandate: "Left sidebar is the exclusive interactive navigation source. Zero duplicate navigation tabs in topbars or content workspaces."
  dual_theme_integrity:
    rule: "WCAG_2_2_AA_AND_NEUTRAL_ZINC"
    mandate: "Canvas, surfaces, and typography must adhere to pure light studio (#ffffff canvas, #0f172a text) and pure monochromatic dark mode (#09090b canvas, #18181b surfaces, #f8fafc text). Zero blue dark mode (slate-900 / slate-950 banned)."
```

## 2. User Personas & Core Journeys

```yaml
user_personas:
  persona_1_live_streamer:
    role: "Professional Gaming & IRL Livestreamer"
    primary_platforms: ["YouTube Live", "Twitch", "Kick", "OBS Studio"]
    pain_points:
      - "Hours spent manually scrubbing through 6-hour VODs to find 30-second clutch moments"
      - "High 30% platform cuts on live chat donations"
      - "Abusive or toxic Hinglish TTS messages bypassing rudimentary profanity filters"
      - "Complicated manual re-encoding of 16:9 streams to 9:16 vertical shorts"
    core_journey:
      step_1: "Streamer pastes active YouTube/Twitch live stream URL or connects RTMP feed in Studio"
      step_2: "Streamly ingests live chat stream, evaluates chat velocity and tip spikes, detecting key moments in real time"
      step_3: "Streamer opens detected highlight in Clipper, reframes to 9:16 vertical format, and publishes directly to connected channels"
      step_4: "Viewers tip via UPI directly to creator's VPA with 0% platform commission; alerts trigger instantaneously on OBS overlay"

  persona_2_stream_editor:
    role: "Content Production Manager / Editor"
    pain_points:
      - "Delayed file transfers and manual subtitle transcription"
      - "Quota limits on social platform APIs"
    core_journey:
      step_1: "Uploads raw recorded VOD (.mp4/.webm) and synchronized chat log file"
      step_2: "Streamly slices video segments natively with sub-second timeline precision"
      step_3: "Inspects multi-platform quota ceilings and schedules syndication"
```

## 3. Functional Requirements & Feature Matrix

```yaml
functional_requirements:
  stream_ingestion_and_connection:
    FR-001:
      title: "Real Stream URL Connection"
      description: "Validates and connects to verified public YouTube and Twitch livestreams via HTTPS, executing DNS pre-lookup to prevent SSRF"
      acceptance_criteria:
        - "Rejects internal IPs (127.0.0.1, 169.254.169.254, RFC1918) with HTTP 400"
        - "Extracts real stream title, live status, and viewer velocity"
        - "Displays explicit error card if stream is offline, private, or invalid"
    FR-002:
      title: "Raw VOD File Ingestion"
      description: "Accepts multipart video uploads (.mp4, .webm) up to 100MB with binary magic byte validation"
      acceptance_criteria:
        - "Verifies first 32 bytes for valid ftyp (MP4) or EBML (WebM) headers"
        - "Rejects non-video files disguised as video with HTTP 400"
        - "Saves files to isolated storage/vods/ with cryptographic UUIDs"

  ai_highlight_detection_and_clipping:
    FR-003:
      title: "Algorithmic Key Moment Detection"
      description: "Analyzes chat velocity z-scores, tipping bursts, and goal events to identify peak excitement timestamps"
      acceptance_criteria:
        - "Calculates authentic hype scores [0-100] based on live event windows"
        - "Displays detected highlights with timestamp range, duration, and triggering signals"
        - "Renders authentic empty state when 0 events or clips have been processed"
    FR-004:
      title: "Vertical 9:16 Video Clipper"
      description: "Performs video trimming and aspect ratio conversion (16:9 to 9:16) with active speaker positioning"
      acceptance_criteria:
        - "Clamps trim durations strictly to [1, 60] seconds"
        - "Slices clips natively with -threads 2 and -preset veryfast"
        - "Renders live 9:16 phone mockup preview with interactive playback scrubber"

  creator_monetization_and_safety:
    FR-005:
      title: "Zero-Commission UPI Tipping & Real-Time Alerts"
      description: "Direct bank settlement via UPI QR codes with real-time SSE event dispatch to OBS Studio browser sources"
      acceptance_criteria:
        - "0% platform commission retained; 100% direct settlement to creator VPA"
        - "SSE broadcast to active OBS overlay sources with sub-50ms propagation"
        - "Recent tips ledger calculates authentic revenue starting at ₹0"
    FR-006:
      title: "Multi-Tier Hinglish TTS Safety Filter"
      description: "Automated phonetic and semantic content moderation screening for abusive words, disguised spellings, phone numbers, and URLs"
      acceptance_criteria:
        - "Toxic messages routed to held review queue for creator manual approval"
        - "Clean messages synthesized to audio chime and spoken via Web Speech / ElevenLabs"

  social_syndication:
    FR-007:
      title: "Multi-Platform Direct Publishing"
      description: "Syndicates 9:16 vertical clips directly to Instagram Reels, YouTube Shorts, and TikTok"
      acceptance_criteria:
        - "Checks authentic environment tokens (INSTAGRAM_ACCESS_TOKEN, GOOGLE_CLIENT_SECRET)"
        - "Returns explicit HTTP 422 Unprocessable Entity with channel connection instructions if tokens are missing"
        - "Zero synthetic or fake mock post links returned in API responses"
```

## 4. Non-Functional Requirements (NFRs) & Service Level Objectives

```yaml
non_functional_requirements:
  performance_and_latency:
    api_p99_latency: "< 85ms for edge REST endpoints"
    ingestion_p99_latency: "< 25ms for streaming chat socket ingest"
    video_slicing_turnaround: "< 8 seconds for a 30-second 1080p clip"
    memory_concurrency_ceiling: "Max 2 active FFmpeg jobs per instance; max 8 queued tasks before HTTP 503 shedding"
  security_and_compliance:
    ssrf_prevention: "Zero allowance of link-local (169.254.169.254) or private RFC1918 network traversal"
    path_traversal: "Canonical prefix verification preventing directory traversal out of designated storage roots"
    rate_limiting: "120 req/min for tipping endpoints; 30 req/min for video slicing and stream connection"
  availability_and_reliability:
    slo_availability: "99.95% uptime"
    health_probes: "Segregated Kubernetes /livez (<1ms event-loop ping) and /readyz (queue capacity check)"
```
