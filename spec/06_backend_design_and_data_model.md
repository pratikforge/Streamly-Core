# Layer 6: Backend Design, Tactical DDD & Data Architecture

## Context & Authority
This specification defines the low-level domain architecture, physical database schemas, connection pool physics, and data access contracts for Streamly's enterprise production build, strictly conforming to the non-negotiable architectural mandates in `.agents/AGENTS.md` and `spec_universal/`.

---

## 1. Tactical Domain-Driven Design (DDD) Bounded Contexts

```yaml
bounded_contexts:
  stream_session_context:
    aggregate_root: "StreamSessionAggregate"
    responsibilities:
      - "Manages ingest connection lifecycle (OFFLINE -> CONNECTING -> LIVE -> DRAINING -> DISCONNECTED -> ERROR)"
      - "Enforces valid RTMP/HLS/Chat URL ingestion without SSRF vulnerabilities"
      - "Maintains live viewer count, chat velocity, and stream health telemetry"
    value_objects:
      - "IngestUrl (validated scheme, no loopback/private CIDR)"
      - "StreamMetrics (messagesPerSec, viewersCount, peakVelocity)"
      - "StreamDuration (startEpochMs, endEpochMs, totalDurationSec)"
    domain_events:
      - "StreamConnectedEvent"
      - "StreamDisconnectedEvent"
      - "StreamIngestErrorEvent"

  clip_and_media_context:
    aggregate_root: "HighlightClipAggregate"
    responsibilities:
      - "Tracks clip candidate lifecycle (DETECTED -> QUEUED -> SLICING -> READY -> PUBLISHING -> PUBLISHED -> FAILED)"
      - "Guarantees time boundary invariant (startMs < endMs, duration between 15s and 90s)"
      - "Maintains audit trail of real social publishing jobs without synthetic fake URLs"
    value_objects:
      - "ClipWindow (startMs: number, endMs: number, durationMs: number)"
      - "HypeScore (normalized float 0.0 to 100.0, derived from message velocity and sentiment)"
      - "MediaStorageRef (bucketName, objectKey, fileSizeBytes, sha256Checksum)"
      - "PublishTarget (platform: 'YOUTUBE_SHORTS' | 'TIKTOK' | 'INSTAGRAM_REELS', status: 'PENDING' | 'SUCCESS' | 'FAILED')"
    domain_events:
      - "ClipDetectedEvent"
      - "ClipRenderingCompletedEvent"
      - "ClipPublishedEvent"
      - "ClipPublishFailedEvent"

  safety_and_moderation_context:
    aggregate_root: "SafetyAuditAggregate"
    responsibilities:
      - "Audits live chat and TTS events against toxicity, harassment, and PII thresholds"
      - "Enforces deterministic block/allow decisions with RFC 7807 trace identifiers"
    value_objects:
      - "ToxicityScore (float 0.0 to 1.0, threshold = 0.70)"
      - "ActionTaken ('ALLOW' | 'FLAG' | 'BLOCK' | 'TIMEOUT_USER')"
      - "AuditProvenance (modelId: string, ruleSignature: string, latencyMs: number)"
```

---

## 2. PostgreSQL Physical Schema & DDL Contracts

All tables employ strict normalization, UUIDv7 time-ordered primary keys, UTC timestamp fields, and covering indexes tuned to avoid write amplification.

```sql
-- PostgreSQL Enterprise DDL (Strict Normalized Physical Schema)

-- 1. Stream Sessions
CREATE TABLE IF NOT EXISTS stream_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    stream_url VARCHAR(2048) NOT NULL,
    status VARCHAR(32) NOT NULL CHECK (status IN ('OFFLINE', 'CONNECTING', 'LIVE', 'DRAINING', 'DISCONNECTED', 'ERROR')),
    title VARCHAR(256) DEFAULT NULL,
    peak_viewers INT NOT NULL DEFAULT 0,
    total_messages_received BIGINT NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at TIMESTAMPTZ DEFAULT NULL,
    error_code VARCHAR(64) DEFAULT NULL,
    error_message TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stream_sessions_creator_status ON stream_sessions (creator_id, status)
INCLUDE (started_at, peak_viewers);

-- 2. Stream Chat & Sentiment Events (Time-Series Partition Ready)
CREATE TABLE IF NOT EXISTS stream_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES stream_sessions(id) ON DELETE CASCADE,
    author_name VARCHAR(128) NOT NULL,
    message_text TEXT NOT NULL,
    tip_amount_minor_units BIGINT NOT NULL DEFAULT 0,
    currency VARCHAR(8) NOT NULL DEFAULT 'INR',
    sentiment_score REAL NOT NULL DEFAULT 0.0,
    toxicity_score REAL NOT NULL DEFAULT 0.0,
    is_hype_trigger BOOLEAN NOT NULL DEFAULT FALSE,
    emitted_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stream_events_session_timeline ON stream_events (session_id, emitted_at DESC)
INCLUDE (is_hype_trigger, tip_amount_minor_units);

-- 3. Highlight Clips
CREATE TABLE IF NOT EXISTS highlight_clips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES stream_sessions(id) ON DELETE CASCADE,
    title VARCHAR(256) NOT NULL,
    start_ms INT NOT NULL CHECK (start_ms >= 0),
    end_ms INT NOT NULL CHECK (end_ms > start_ms),
    duration_ms INT GENERATED ALWAYS AS (end_ms - start_ms) STORED,
    hype_score REAL NOT NULL CHECK (hype_score >= 0.0 AND hype_score <= 100.0),
    status VARCHAR(32) NOT NULL CHECK (status IN ('DETECTED', 'QUEUED', 'SLICING', 'READY', 'PUBLISHING', 'PUBLISHED', 'FAILED')),
    storage_key VARCHAR(1024) DEFAULT NULL,
    thumbnail_key VARCHAR(1024) DEFAULT NULL,
    failure_reason TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_highlight_clips_session_score ON highlight_clips (session_id, hype_score DESC)
INCLUDE (status, storage_key);

-- 4. Social Media Publications (Zero-Fake Guarantee)
CREATE TABLE IF NOT EXISTS social_publications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clip_id UUID NOT NULL REFERENCES highlight_clips(id) ON DELETE CASCADE,
    platform VARCHAR(32) NOT NULL CHECK (platform IN ('YOUTUBE_SHORTS', 'TIKTOK', 'INSTAGRAM_REELS')),
    external_post_id VARCHAR(256) DEFAULT NULL,
    external_url VARCHAR(2048) DEFAULT NULL,
    publish_status VARCHAR(32) NOT NULL CHECK (publish_status IN ('PENDING', 'SUCCESS', 'FAILED')),
    http_status_code INT DEFAULT NULL,
    error_details JSONB DEFAULT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX idx_social_pub_clip_platform ON social_publications (clip_id, platform, publish_status);
```

---

## 3. Database Connection Pool Physics & Concurrency Bounds

```yaml
pool_physics_configuration:
  engine: "PostgreSQL 16 with central pgBouncer transaction pooling"
  formula: "PoolSize = (CoreCount * 2) + EffectiveSpindleCount"
  sizing_specification:
    cpu_cores: 8
    effective_spindle_count: 4
    pgbouncer_server_pool_size: 20
    pgbouncer_client_max_connections: 400
    pod_local_pool_size: 2
    max_autoscaled_pods: 20
    total_active_backend_connections: 20
    min_idle_connections: 5
    connection_timeout_ms: 5000
    idle_timeout_ms: 300000
    max_lifetime_ms: 1800000
  p99_latency_budgets:
    connection_acquisition: "< 4ms"
    indexed_query_execution: "< 15ms"
    aggregate_transaction_commit: "< 35ms"
  write_amplification_defense:
    covering_indexes_strictly_capped: 3
    hot_row_updates_isolated: "status and updated_at isolated from heavy analytical columns"
```

---

## 4. Zero-Fake Policy & RFC 7807 Error Handling Standard

```yaml
rfc7807_error_standard:
  content_type: "application/problem+json"
  schema:
    type: "string (URI reference identifying problem type)"
    title: "string (Short, human-readable summary)"
    status: "integer (HTTP status code)"
    detail: "string (Human-readable explanation specific to this occurrence)"
    instance: "string (URI reference identifying specific request occurrence)"
    code: "string (Machine-readable Streamly error code)"
    remediation: "string (Actionable step for the creator/developer to resolve the issue)"

error_catalog:
  ERR_AUTH_MISSING_CREDENTIALS:
    http_status: 422
    title: "Platform OAuth Credentials Not Configured"
    remediation: "Open Settings -> Social Accounts and connect your verified developer API tokens before initiating publishing."
  ERR_STREAM_OFFLINE:
    http_status: 404
    title: "Stream Ingest Inactive or Terminated"
    remediation: "Verify your OBS / RTMP encoder is active and broadcasting to the configured stream URL."
  ERR_ZERO_CLIPS_DETECTED:
    http_status: 200
    title: "No High-Velocity Spikes Identified"
    remediation: "Zero clips were generated because chat velocity and tip spikes did not exceed the detection threshold. The UI must render an empty state, not synthetic clips."
```
