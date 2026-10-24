# Streamly AI Clipping & Video Repurposing Engine
## Canonical Architecture, Data Schemas & Implementation Blueprint

> **Status:** Canonical Specification  
> **Engineering Methodology:** Cleanroom Independent Architecture & Multimodal Signal Intelligence  
> **Target Platform:** Streamly Core Platform (Next.js + NestJS + PostgreSQL + Redis/BullMQ + S3 + Remotion/FFmpeg)

---

## 1. Executive Architecture Overview

This specification establishes the blueprint for integrating an enterprise-grade AI Video Repurposing and Viral Clipping Engine into Streamly. Grounded in industry-standard video repurposing patterns and published academic multimodal models, this engine takes long-form livestream recordings, YouTube streams, or uploaded videos (10 to 180 minutes) and autonomously decomposes them into high-virality 9:16 short-form videos with word-level kinetic captions, active speaker tracking, AI-generated hook titles, and B-roll overlays.

### 1.1 Core Engine Subsystems

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          Streamly Ingestion Gateway                         │
│  - Multipart S3 Direct Upload  - YouTube / Twitch Downloader (yt-dlp)       │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       BullMQ Distributed Video Pipeline                     │
│                                                                             │
│  Stage 1: Media Normalization & Audio Extraction (FFmpeg 16kHz mono)        │
│  Stage 2: Transcription & Diarization (Faster-Whisper / WhisperX)           │
│  Stage 3: Virality Intelligence & Segment Detection (LLM Prompting)        │
│  Stage 4: Active Speaker Detection & Dynamic Cropping (MediaPipe / YOLO)    │
│  Stage 5: AI Hook & Title Generation (Hook Engine)                          │
│  Stage 6: Contextual B-Roll Overlay Generation                              │
│  Stage 7: Subtitle Kinetic Styling (Remotion / Canvas / FFmpeg)             │
│  Stage 8: Multi-Platform Social Publishing Gateway (Meta / YouTube / TikTok)│
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Streamly Creator Suite (Frontend)                     │
│  - Project Results Page with Virality Scores (0-100)                        │
│  - Text-Driven Video Editor (Cut-by-Transcript via Lexical)                 │
│  - Dynamic Keyframe Framing Canvas (Fill, Split, Fit-Blur, PiP)            │
│  - Streamly Copilot (Interactive Clarification & Task Execution)            │
│  - Kinetic Preset Library (Bold Punch, Word Glow, Highlighter Box, Clean)   │
│  - 1-Click Export (MP4, Adobe Premiere XML, Final Cut Pro XML, SRT)        │
│  - Autopost & Social Scheduling (YouTube Shorts, Instagram Reels, TikTok)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Dynamic 16:9 to 9:16 Vertical Aspect Ratio Re-Framing Engine

The **Keyframe Track Layout Engine (`calculateAdaptiveCropAreas`)** mathematically resolves how horizontal 16:9 widescreen footage is dynamically converted to 9:16 vertical short-form video using active speaker detection and motion damping.

### 2.1 The 4 Re-Framing Layout Modes

```
      [ 16:9 Original Frame ]             ===>        [ 9:16 Output Canvas ]

 1. FillLayout (Active Speaker)                 ┌─────────────────────────────┐
    ┌─────────────────────────────┐             │                             │
    │        [Face]               │             │           [Face]            │
    │        ◄-w-►                │             │                             │
    └─────────────────────────────┘             │       (Active Speaker)      │
                                                └─────────────────────────────┘

 2. SplitLayout (2-Speaker Podcast)             ┌─────────────────────────────┐
    ┌─────────────────────────────┐             │       Speaker 1 (Top)       │
    │   [Spk 1]         [Spk 2]   │             ├─────────────────────────────┤
    │                             │             │      Speaker 2 (Bottom)     │
    └─────────────────────────────┘             └─────────────────────────────┘

 3. FitLayout (Background Blur)                 ┌─────────────────────────────┐
    ┌─────────────────────────────┐             │      Blurred Duplicate      │
    │     Full 16:9 Landscape     │             ├─────────────────────────────┤
    │      Gameplay / Slides      │             │     Full 16:9 Landscape     │
    └─────────────────────────────┘             ├─────────────────────────────┤
                                                │      Blurred Duplicate      │
                                                └─────────────────────────────┘

 4. ScreenLayout (Picture-in-Picture)           ┌─────────────────────────────┐
    ┌─────────────────────────────┐             │                             │
    │    Slide / Screen Share     │             │      Screen / Slides        │
    │                     [Face]  │             │                             │
    └─────────────────────────────┘             │                ┌───────┐    │
                                                │                │[Face] │    │
                                                │                └───────┘    │
                                                └─────────────────────────────┘
```

### 2.2 Re-Framing Mathematical Specifications

Let $R_{in} = \frac{16}{9} \approx 1.7778$ (original ratio) and $R_{out} = \frac{9}{16} = 0.5625$ (target vertical ratio). Coordinates are normalized $[0.0, 1.0]$.

#### A. `FillLayout` (Active Speaker Tracking)
- **Crop Dimensions:**
  - $CropHeight = 1.0$ (spans full 100% height of 16:9 frame)
  - $CropWidth = CropHeight \times \frac{R_{out}}{R_{in}} = 1.0 \times \frac{9/16}{16/9} = \frac{81}{256} \approx 0.3164$ (takes 31.64% of horizontal width)
- **Center Anchoring:**
  - Given active speaker face center $X_{face} \in [0.0, 1.0]$:
  - $X_{crop} = \max\left(0.0, \min\left(1.0 - 0.3164, X_{face} - \frac{0.3164}{2}\right)\right)$
  - $Y_{crop} = 0.0$
- **Motion Damping & Smoothing:**
  - To prevent optical jitter as the speaker turns or breathes, $X_{crop}(t)$ is filtered using an exponential moving average (EMA) or Kalman filter:
    $$X_{smooth}(t) = \alpha \cdot X_{crop}(t) + (1 - \alpha) \cdot X_{smooth}(t - 1) \quad (\alpha = 0.15)$$
  - Rapid speaker turns execute a camera pan transition across $250\text{ms}$.

#### B. `SplitLayout` (2-Person Podcast / Dialogue)
- When diarization or face detection identifies 2 distinct primary speakers in the frame:
- The 9:16 vertical frame ($1080 \times 1920$) is split into two $1080 \times 960$ boxes ($9:8$ ratio each).
- **Top Box ($y \in [0, 960]$):**
  - Crop box centered on Speaker 1's coordinates $X_{spk1}, Y_{spk1}$.
  - $CropWidth = CropHeight \times (9/8) / (16/9) = \frac{9/8}{16/9} \approx 0.6328$.
- **Bottom Box ($y \in [960, 1920]$):**
  - Crop box centered on Speaker 2's coordinates $X_{spk2}, Y_{spk2}$.
- When one speaker speaks, a subtle visual border or highlight glows around that active speaker's sub-frame.

#### C. `FitLayout` (Letterbox with Blurred Background)
- For gameplay, code editors, or wide scenery where cropping faces destroys content:
- **Foreground:** Full 16:9 frame scaled down to width $1080\text{px}$, resulting in height $607.5\text{px}$. Placed at vertical center ($Y = \frac{1920 - 607.5}{2} \approx 656\text{px}$).
- **Background:** Identical video scaled up by $300\%$, centered, and passed through FFmpeg Gaussian blur:
  ```bash
  ffmpeg -i in.mp4 -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=luma_radius=35:luma_power=3[bg];[0:v]scale=1080:608[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" out.mp4
  ```

#### D. `ScreenLayout` / `Pip` (Picture-in-Picture)
- Screen share fills the 9:16 canvas using `FitLayout` or top-half fill.
- The presenter's face is extracted into `pipAvatarArea` and `pipAvatarCropArea` as an overlaid circle ($r = 160\text{px}$) with an animated 3px border in the bottom-right corner.

---

## 3. Social Media Direct Publishing Pipeline (Instagram, TikTok, YouTube)

Based on official developer specifications for social media direct publishing APIs:

### 3.1 Platform Capabilities & Metadata Limits Matrix

```typescript
export const SOCIAL_PLATFORM_CONFIG = {
  YOUTUBE: {
    name: "YouTube Shorts",
    maxTitleLength: 100,
    maxDescriptionLength: 2200,
    forbiddenChars: ["<", ">"],
    requiresAuth: "OAuth2 Google",
    api: "YouTube Data API v3 (videos.insert)"
  },
  TIKTOK_USER: {
    name: "TikTok (User Creator Inbox)",
    sideHint: "Sends to TikTok App Inbox for final approval",
    maxTitleLength: 1000,
    maxDescriptionLength: 1000,
    api: "TikTok Content Posting API (v2/post/publish/creator_info/query)"
  },
  TIKTOK_BUSINESS: {
    name: "TikTok (Direct Feed Post)",
    maxTitleLength: 1000,
    maxDescriptionLength: 1000,
    api: "TikTok Direct Post API (v2/post/publish/video/init)"
  },
  INSTAGRAM_BUSINESS: {
    name: "Instagram Reels",
    maxTitleLength: 2200,
    maxDescriptionLength: 2200,
    maxHashtags: 30, // Strict Meta API enforcement
    maxMentions: 20, // Strict Meta API enforcement
    requiresAccountType: "Instagram Professional / Business linked to a Facebook Page",
    api: "Meta Instagram Graph API (v19.0+)"
  },
  FACEBOOK_PAGE: {
    name: "Facebook Page",
    maxTitleLength: 255,
    maxDescriptionLength: 50000,
    api: "Meta Graph API (page/videos)"
  },
  THREADS: {
    name: "Threads",
    maxTitleLength: 500,
    maxDescriptionLength: 500,
    api: "Threads API (threads_basic, threads_content_publish)"
  },
  BLUESKY: {
    name: "Bluesky",
    maxTitleLength: 300,
    maxDescriptionLength: 300,
    sideHint: "Requires verified email on AT Protocol",
    api: "AT Protocol com.atproto.repo.createRecord"
  }
};
```

### 3.2 The Instagram Direct Posting Workflow (Meta Graph API)

Personal Instagram accounts **cannot** receive automated video posts via API. Meta requires an **Instagram Professional or Business Account linked to a Facebook Page**.

#### 3-Phase Publishing Protocol

```mermaid
sequenceDiagram
    autonumber
    actor Creator
    participant StreamlyApp as Streamly Frontend
    participant StreamlyBackend as Streamly API / BullMQ
    participant S3Storage as Amazon S3 (Public CDN)
    participant MetaApi as Meta Graph API (graph.facebook.com)

    Creator->>StreamlyApp: Clicks "Publish to Instagram Reels"
    StreamlyApp->>StreamlyBackend: POST /api/v1/social/publish { clipId, platform: 'INSTAGRAM_BUSINESS', caption }
    
    StreamlyBackend->>S3Storage: Generate public signed HTTPS video URL (expires in 6 hours)
    
    Note over StreamlyBackend,MetaApi: Phase 1: Container Creation
    StreamlyBackend->>MetaApi: POST /v19.0/{ig_user_id}/media
    Note right of StreamlyBackend: Payload:<br/>media_type="REELS"<br/>video_url=https://s3.../clip_1080x1920.mp4<br/>caption="Viral tip #podcast #streamer"<br/>share_to_feed=true
    MetaApi-->>StreamlyBackend: 200 OK { id: "CONTAINER_ID_12345" }

    Note over StreamlyBackend,MetaApi: Phase 2: Transcoding Status Polling
    loop Every 5 seconds (Max 3 minutes)
        StreamlyBackend->>MetaApi: GET /v19.0/{CONTAINER_ID_12345}?fields=status_code
        MetaApi-->>StreamlyBackend: { status_code: "IN_PROGRESS" }
    end
    MetaApi-->>StreamlyBackend: { status_code: "FINISHED" }

    Note over StreamlyBackend,MetaApi: Phase 3: Final Publication
    StreamlyBackend->>MetaApi: POST /v19.0/{ig_user_id}/media_publish
    Note right of StreamlyBackend: Payload: { creation_id: "CONTAINER_ID_12345" }
    MetaApi-->>StreamlyBackend: 200 OK { id: "IG_MEDIA_PERMANENT_ID" }

    StreamlyBackend->>StreamlyApp: Socket.IO emit: "social.published" { platform: "Instagram", url: "https://instagram.com/reel/..." }
    StreamlyApp->>Creator: Notification: "Published to Instagram Reels!"
```

### 3.3 The OAuth Connection Bridge (`BroadcastChannel`)
How Streamly handles multi-account social onboarding seamlessly without breaking creator state:
1. When creator clicks **"Connect Instagram"**, frontend opens a popup:
   `window.open('/api/v1/social/oauth/instagram?attemptId=att_xyz', '_blank', 'width=600,height=750')`
2. Creator authorises Meta Facebook permissions (`instagram_basic`, `instagram_content_publish`, `pages_show_list`).
3. Meta redirects to Streamly backend callback $\to$ backend exchanges authorization code for long-lived page access token (valid 60 days).
4. Popup lands on `/post/plansocial` bridge:
   ```typescript
   const channel = new BroadcastChannel(`plansocial-INSTAGRAM_BUSINESS-${attemptId}`);
   channel.postMessage({ success: true, accountName: "@streamly_creator", extUserId: "178414..." });
   channel.close();
   window.close();
   ```
5. Parent window listens to the channel, automatically refreshes account list, and enables the publish button with zero page reload.

---

## 4. Complete Database Schema (PostgreSQL Aurora DDL)

```sql
-- 1. Video Ingestion Sources
CREATE TABLE video_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('upload', 'youtube', 'twitch', 'zoom', 'stream_archive')),
    source_url TEXT,
    raw_s3_key TEXT NOT NULL,
    duration_seconds NUMERIC(10, 2) NOT NULL DEFAULT 0,
    aspect_ratio VARCHAR(10) NOT NULL DEFAULT '16:9',
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    status VARCHAR(50) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'downloading', 'transcribing', 'analyzing', 'completed', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Transcripts with Word-Level Timestamps
CREATE TABLE video_transcripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES video_projects(id) ON DELETE CASCADE,
    speaker_id VARCHAR(50) NOT NULL DEFAULT 'spk_0',
    sentence_index INT NOT NULL,
    start_ms INT NOT NULL,
    end_ms INT NOT NULL,
    text TEXT NOT NULL,
    words_json JSONB NOT NULL, -- Array of [{word: "Hello", start: 120, end: 450, punctuation: ""}]
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_transcripts_project ON video_transcripts(project_id, start_ms);

-- 3. AI Generated Curated Clips
CREATE TABLE curated_clips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES video_projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    virality_score INT NOT NULL CHECK (virality_score BETWEEN 0 AND 100),
    hook_score INT NOT NULL CHECK (hook_score BETWEEN 0 AND 30),
    flow_score INT NOT NULL CHECK (flow_score BETWEEN 0 AND 30),
    payoff_score INT NOT NULL CHECK (payoff_score BETWEEN 0 AND 40),
    score_reason TEXT NOT NULL,
    topic_tags TEXT[] NOT NULL DEFAULT '{}',
    start_ms INT NOT NULL,
    end_ms INT NOT NULL,
    duration_ms INT GENERATED ALWAYS AS (end_ms - start_ms) STORED,
    aspect_ratio VARCHAR(10) NOT NULL DEFAULT '9:16' CHECK (aspect_ratio IN ('9:16', '1:1', '16:9', '4:5')),
    layout_mode VARCHAR(50) NOT NULL DEFAULT 'auto_speaker' CHECK (layout_mode IN ('auto_speaker', 'split_screen', 'fill', 'blur_background', 'pip')),
    crop_areas_json JSONB NOT NULL DEFAULT '[]', -- Array of keyframe crop boxes [{startMs, endMs, x, y, width, height}]
    caption_preset VARCHAR(50) NOT NULL DEFAULT 'bold_punch',
    has_auto_hook BOOLEAN NOT NULL DEFAULT FALSE,
    auto_hook_text TEXT,
    auto_hook_duration_ms INT DEFAULT 0,
    cut_segments_json JSONB NOT NULL DEFAULT '[]', -- Array of [start_ms, end_ms] kept
    broll_layers_json JSONB NOT NULL DEFAULT '[]', -- Array of B-roll overlays
    rendered_s3_key TEXT,
    thumbnail_s3_key TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'ready' CHECK (status IN ('draft', 'rendering', 'ready', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_clips_project_score ON curated_clips(project_id, virality_score DESC);

-- 4. Social Accounts & Autopost Schedules
CREATE TABLE creator_social_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('youtube_shorts', 'tiktok_user', 'tiktok_business', 'instagram_business', 'threads', 'facebook_page', 'bluesky')),
    account_name VARCHAR(255) NOT NULL,
    platform_account_id VARCHAR(255) NOT NULL,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    token_expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(creator_id, platform, platform_account_id)
);

CREATE TABLE social_autopost_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
    clip_id UUID NOT NULL REFERENCES curated_clips(id) ON DELETE CASCADE,
    social_account_id UUID NOT NULL REFERENCES creator_social_accounts(id) ON DELETE CASCADE,
    caption TEXT NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'publishing', 'published', 'failed')),
    external_post_id VARCHAR(255),
    error_log TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 5. Summary of Implementation Tasks for Streamly

1. **`SpeakerCropEngine`**: Implement MediaPipe Face Mesh module calculating dynamic `cropAreas` with motion damping ($X_{smooth}$) and dual-speaker split layout.
2. **`SocialPublishingService`**: Implement Meta Graph API v19.0 client with 3-phase Reels container polling and BroadcastChannel OAuth handshakes.
3. **`RemotionSubtitles`**: Implement the 6 core kinetic caption presets (`Bold Punch`, `Word Glow`, `Highlighter Box`, `Amplitude Shake`, `Editorial Clean`, `Individual Focus`).
4. **`StreamlyCopilot`**: Connect WebSocket chat agent with structured prompt cards.

---
*Authored by Streamly Autonomous Systems Architecture Team.*
