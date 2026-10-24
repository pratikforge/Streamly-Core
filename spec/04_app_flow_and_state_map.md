# Streamly App Flow & State Map

This specification defines the complete user journey, route architecture, and the 6 mandatory UI states across all 8 dedicated studio routes in Streamly Enterprise.

## 1. Route Navigation Architecture

```yaml
route_navigation_map:
  singular_source_of_truth: "Left Collapsible Sidebar (Sidebar.tsx)"
  active_routes:
    1_overview:
      path: "/dashboard?tab=overview"
      title: "Overview"
      purpose: "Creator KPI metrics, settled transaction ledger, and stream status"
    2_highlights:
      path: "/dashboard?tab=highlights"
      title: "Highlights"
      purpose: "Live stream ingestion, URL connector, and AI viral moment detector"
    3_clipper:
      path: "/dashboard?tab=clipper"
      title: "Clipper"
      purpose: "Vertical 9:16 video trimming, timeline scrubber, and export engine"
    4_safety:
      path: "/dashboard?tab=safety"
      title: "Safety"
      purpose: "Hinglish/phonetic TTS donation moderation queue and content filter"
    5_widgets:
      path: "/dashboard?tab=widgets"
      title: "Widgets"
      purpose: "OBS Studio browser source overlay URLs, dimensions, and copy controls"
    6_goals:
      path: "/dashboard?tab=goals"
      title: "Goals"
      purpose: "Live donation goal progress bar, targets, and overlay link"
    7_alerts:
      path: "/dashboard?tab=alerts"
      title: "Alerts"
      purpose: "OBS alert chime sound selection, volume slider, and test SSE dispatch"
    8_settings:
      path: "/dashboard?tab=settings"
      title: "Settings"
      purpose: "Creator profile, linked UPI VPA, social OAuth connection tokens"

  public_routes:
    public_tip_page:
      path: "/creator/[slug]"
      purpose: "Fan donation portal with UPI QR code and message input"
    obs_overlay_alerts:
      path: "/overlay/alerts/[creatorId]"
      purpose: "Transparent OBS alert box (popups, audio chimes, Hinglish TTS)"
    obs_overlay_goals:
      path: "/overlay/goals/[creatorId]"
      purpose: "Transparent OBS donation goal bar overlay"
```

## 2. The 6 Mandatory UI States Matrix

```yaml
six_ui_states_matrix:
  route_1_overview:
    ideal_state: "Renders live KPI cards with real earnings, active stream status badge, and settled transaction table"
    loading_state: "Hairline pulse skeletons across KPI cards and ledger rows; zero layout shift"
    empty_state: "Earnings display ₹0, 0 transactions; tips ledger shows Inbox icon with 'No live tips recorded yet. Once viewers tip through your public page or overlay, settled transactions appear here.'"
    validation_state: "Instant feedback on custom date range pickers"
    error_state: "Alert card with 'Failed to fetch ledger transactions: [HTTP Error]'; 'Retry' button"
    offline_state: "Top bar banner: 'Offline Mode - Displaying cached local ledger'"

  route_2_highlights:
    ideal_state: "Displays active stream metadata, real-time message velocity chart, and detected highlight cards with hype scores"
    loading_state: "Loading skeleton cards for detected highlights"
    empty_state: "Video player unmounted; displays clean upload dropzone and stream URL connection input with text: 'No highlights detected. Connect your live stream URL or upload a stream recording above to extract key moments.'"
    validation_state: "Inline error if stream URL fails regex or domain whitelist (e.g. 'Only YouTube and Twitch URLs are supported')"
    error_state: "Prominent error card: 'Stream Ingestion Error: [SSRF Blocked / Private Stream / Offline]'; 'Verify URL & Retry' button"
    offline_state: "Ingestion paused; shows 'Disconnected from live chat feed'"

  route_3_clipper:
    ideal_state: "Interactive HTML5 video player in 9:16 phone mockup, active timeline duration slider, and MP4 export triggers"
    loading_state: "Pulsing phone frame while video metadata loads"
    empty_state: "Displays centered Film icon: 'No video clip loaded. Select a detected highlight from Highlights or upload a recording to start trimming.'"
    validation_state: "Trim slider prevents start timestamp >= end timestamp; clamps duration to [1, 60] seconds"
    error_state: "Notice card: 'Video Transcoder Error: [FFmpeg Error Code]'; 'Download Raw Video' fallback button"
    offline_state: "Local video processing remains active if video was already cached in memory"

  route_4_safety:
    ideal_state: "Real-time list of screened TTS donation messages categorized as Safe, Flagged, or Held"
    loading_state: "Skeleton list of moderation items"
    empty_state: "Shield icon: 'Moderation Queue Clear. No pending messages held for review.'"
    validation_state: "Instant feedback when adding custom blocked keywords"
    error_state: "Notice: 'TTS Moderation Service Unavailable'; safe mode default (holds all incoming messages)"
    offline_state: "Queues incoming messages locally in memory without broadcasting"

  route_5_social_publish_modal:
    ideal_state: "Shows connected channel handles (e.g. '@creator'), video preview, caption input, and active 'Publish to Reels' CTA"
    loading_state: "Progress bar showing authentic transcode validation and upload chunk transfer"
    empty_state: "N/A (Modal opens for a selected clip)"
    validation_state: "Highlights missing caption or invalid video aspect ratio"
    error_state: "Warning callout: 'Channel Not Connected: Configure INSTAGRAM_ACCESS_TOKEN in environment or link account in Settings to publish live reels.' Zero fake links displayed."
    offline_state: "Publish button disabled with tooltip: 'Internet connection required to syndicate to social platforms'"
```
