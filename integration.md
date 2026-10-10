Here is the detailed architectural plan to handle **live creator stream connection** and **arbitrary judge-supplied videos and chat logs**, covering every single requirement from the problem statement.

---

### Part 1: System for Creator to Connect to the Stream

To allow a creator to connect to their stream and extract hype moments, we will build a **Dual-Mode Stream Ingestion Pipeline**:

1. **Mode A: Live Real-Time Stream Ingestion (During Stream)**
   - **How it works:** As the creator streams, Streamly actively ingests their live chat and donation events in real time.
   - **Mechanism:**
     - **OBS / Webhook Hook:** Streamly provides an ingestion endpoint (`/api/stream/ingest-event`) or a local OBS WebSocket / Twitch IRC / YouTube Live chat listener.
     - **Rolling Time-Series Buffer:** All chat messages, hype words, and UPI tip notifications are buffered into an in-memory sliding time window with millisecond timestamps relative to stream start.
     - **1-Click Extraction:** At any point during or immediately after the stream, the creator clicks **"⚡ Extract Hype Moments From Active Stream"**. Streamly inspects the live buffer, identifies the top hype peaks, and cuts clips from the stream recording.

2. **Mode B: Stream URL / VOD Connector**
   - **How it works:** The creator pastes their YouTube Live / Twitch stream URL or a local OBS recording folder path.
   - Streamly reads the stream's timestamps and synchronizes it with the event log.

---

### Part 2: Handling Unseen Video & Chat Logs from Judges

On evaluation day, judges will provide a **random, unseen VOD file** and an **unseen chat log**. To guarantee 100% success without hardcoded assumptions, we will implement:

1. **Universal Multi-Format Chat Log Parser (`chat-parser.js`)**
   Judges might provide chat logs in different formats. Our parser will automatically detect and parse:
   - **JSON Format:** `[{ time/timestamp/offset: 142, user: "...", text/message: "..." }]`
   - **Standard Timestamped Text (Twitch/YouTube format):**
     - `[00:02:15] Username: PogChamp`
     - `02:15 - Username: OMG WHAT A CLUTCH 🔥`
   - **CSV Format:** `timestamp,username,message`
   - If timestamps are in ISO dates (`2026-10-10T12:05:30Z`), the parser automatically normalizes them to relative stream seconds (`t=0` to `t=N`).

2. **Zero-Friction VOD Ingestion (Local File Path + Drag-and-Drop Upload)**
   - Long stream VODs can be large (hundreds of MBs or GBs). A browser upload might be slow.
   - We will support **both**:
     - **Direct File Path input:** Judges can simply enter `C:\Path\To\judge_vod.mp4` (instant zero-delay processing).
     - **Drag-and-Drop Upload:** Multipart file dropzone via `/api/stream/upload` for uploading `.mp4`, `.mkv`, or `.webm`.

3. **Dynamic FFmpeg Clipping Engine on Random Videos**
   - Streamly runs the multi-signal algorithm on the judges' exact chat data to find top 3–5 velocity peaks.
   - Uses `ffprobe` to determine the video duration and resolution.
   - Uses `ffmpeg` to extract exact 30-second clips from the judges' video at `[peak - 8s]` to `[peak + 22s]`.
   - Saves them to `public/clips/judge_clip_1.mp4`, etc.

4. **Multi-Signal Detection (Audio Peak Analysis Fallback)**
   - What if judges provide a video with sparse chat?
   - We will include an FFmpeg audio energy pass (`astats` filter) to detect shouting / cheering / volume spikes in the VOD, combining audio decibels + chat speed for 100% reliable peak detection.

---

### Part 3: Handling All Remaining Problem Statement Requirements

| Requirement | What We Will Implement |
| :--- | :--- |
| **Cut 3 to 5 short clips using FFmpeg** | Automated FFmpeg extraction producing 3–5 `.mp4` video files saved to `public/clips/` with thumbnail generation. |
| **Display clips on dashboard with timestamps & selection reasons** | Dashboard cards showing video preview, exact timestamp range (`02:15 - 02:45`), hype score (`96/100`), and plain-English reasons (e.g. *"Chat velocity spiked to 284 msgs/sec with 18 'CLUTCH' reactions"*). |
| **Stretch Goal: 9:16 Vertical Shorts Export** | FFmpeg filter `crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920` converting selected horizontal clips into TikTok / YouTube Shorts ready format on demand. |
| **TTS Safety Filter (Hinglish & Disguised Spellings)** | Multi-layer normalization engine already built in `safety-filter.js`: stripping zero-width spaces, collapsing spaced letters (`f u c k`, `k u t t a`), resolving leetspeak (`m@@d@rch0d`, `b!tc#`), and Hinglish/Devanagari abuse dictionaries. |
| **Phone numbers in words & digits** | English (`nine eight two zero...`) and Hindi (`nau aath saat...`) spelled-out numbers converted to digits and flagged as `PHONE_NUMBER_LEAK`. |
| **Obfuscated links & URLs** | Interception of `[dot]`, shorteners (`bit.ly`, `discord.gg`), and giveaway scam URLs as `SUSPICIOUS_LINK`. |
| **Held for Review Queue** | Flagged messages enter `PENDING_MODERATION` status. TTS and audio alerts are suppressed. Creator can review, edit/redact, or reject. |
| **Live Judge Evaluation Mode** | Dedicated UI panel: **"🧪 Test Any Message (Judges Playground)"** where judges can submit custom tricky messages and see instant detection classification. |

---

### Implementation Plan & Work Breakdown

```yaml
plan_metadata:
  target_duration_minutes: 35
  designated_skills:
    - "api-and-interface-design"
    - "security-and-hardening"
    - "frontend-ui-engineering"
    - "verification-before-completion"
    - "graphify"
  guardrail_declarations:
    harmful_command_boundaries: "Zero destructive commands (Rule 32)."
    vcs_and_git_isolation: "All modifications stay local until explicit push instruction (Rule 24)."
    golden_path_verification: "Tested with arbitrary sample VOD and raw text chat logs."
```

#### Milestone 1: Universal Chat & Event Log Ingestion Engine
- **Module:** `Streamly_demo/chat-parser.js`
- **Responsibilities:**
  - Auto-detect input format (JSON array, text with timestamps `[HH:MM:SS]`, CSV).
  - Normalize timestamps to relative seconds (`time: number`).
  - Calculate chat velocity curve and identify spike timestamps.

#### Milestone 2: Stream Connector & VOD Ingestion Service
- **Module:** `Streamly_demo/stream-connector.js`
- **Responsibilities:**
  - Handle file paths or file uploads (`judge_stream.mp4`).
  - Probe video duration and streams via `ffprobe`.
  - Process unseen video + parsed chat log $\to$ invoke FFmpeg $\to$ output 3–5 clips.
  - Generate 9:16 vertical shorts versions on demand.

#### Milestone 3: Live API Endpoints & Server Wiring
- **Module:** `Streamly_demo/server.js`
- **Endpoints to add/enhance:**
  - `POST /api/stream/ingest-custom-vod`: Accepts `{ videoPath, chatLogContent, format }`, runs the dynamic pipeline, and returns the generated clips list.
  - `POST /api/stream/upload-vod`: Multipart upload for video and chat files.
  - `POST /api/stream/live-event`: Endpoint to append live chat/tip events during active stream.
  - `GET /api/stream/live-extract`: 1-click hype moment extraction from the active live stream buffer.

#### Milestone 4: Creator Dashboard Integration (UI Panels)
- **Module:** `Streamly_demo/public/dashboard.html` (or backend data provider)
- **Features to display:**
  - **"📂 Load Judge VOD & Chat Log" Modal / Form:** Allows judges to select a video file and paste/upload chat text.
  - **Live Dynamic Clip Grid:** Displays the resulting clips with interactive video player, timestamps, and reason badges.
  - **"📱 Export 9:16 Shorts" Button:** Calls the FFmpeg vertical crop on whichever clip is selected.
  - **"🧪 Tricky Donation Playground":** Live input box where judges can submit tricky donation strings and inspect the instant safety filter breakdown.

#### Milestone 5: End-to-End Verification with Random Inputs
- Create a test script (`test-random-stream.js`) that simulates a completely unseen video file and arbitrary text chat log to prove clips are generated from scratch with zero hardcoded values.
- Verify 10/10 judge test cases in the live interface.
- Run `graphify update .` to update the knowledge graph.

---

Let me know if you would like me to proceed with implementing this plan!