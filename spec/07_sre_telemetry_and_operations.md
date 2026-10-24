# Layer 7: SRE, Telemetry, Observability & Operations

## Context & Authority
This specification defines the Site Reliability Engineering (SRE) standards, Prometheus alerting rules, OpenTelemetry distributed tracing schemas, 3-tier health check contracts, and deployment topologies for Streamly's enterprise production build, strictly conforming to `.agents/AGENTS.md` and `spec_universal/`.

---

## 1. SRE Service Level Objectives (SLOs) & Error Budgets

```yaml
streamly_sre_slo_table:
  api_availability:
    target: "99.9% uptime per calendar month"
    sli_definition: "Successful HTTP requests (non-5xx) / Total valid HTTP requests"
    error_budget_30d: "43.2 minutes downtime / budget depletion allowance"
  clipper_processing_latency:
    target: "95% of 60s clips processed and sliced in < 45 seconds"
    sli_definition: "Duration from ClipQueuedEvent to ClipRenderingCompletedEvent"
    error_budget: "5% violation tolerance during peak streaming windows"
  live_chat_velocity_lag:
    target: "P99 chat ingest-to-spike computation latency < 250ms"
    sli_definition: "Timestamp difference between chat event emission and sliding window aggregation"
```

---

## 2. Multi-Burn-Rate Prometheus Alerting Rules

Conforming to Google SRE multi-burn-rate methodology with low-traffic PromQL guards:

```yaml
alerting_spec:
  rules:
    - alert_name: "StreamlyHighHttpErrorBurnRateFast"
      expr: >
        (sum(rate(http_requests_total{status=~"5.."}[1h])) 
         / sum(rate(http_requests_total[1h]))) > (14.4 * 0.001)
        and sum(rate(http_requests_total[1h])) > 10
      for: "2m"
      severity: "page"
      description: "14.4x burn rate consuming 2% of monthly 30d error budget in 1 hour."

    - alert_name: "StreamlyHighHttpErrorBurnRateSlow"
      expr: >
        (sum(rate(http_requests_total{status=~"5.."}[6h])) 
         / sum(rate(http_requests_total[6h]))) > (6 * 0.001)
        and sum(rate(http_requests_total[6h])) > 10
      for: "15m"
      severity: "ticket"
      description: "6x burn rate consuming 5% of monthly error budget over 6 hours."

    - alert_name: "FFmpegChildProcessSaturation"
      expr: >
        (sum(streamly_active_ffmpeg_workers) / (count(up{job="streamly-app"}) * 2)) > 0.85
        or avg(streamly_worker_queue_depth) > 6
      for: "1m"
      severity: "page"
      description: "Active FFmpeg video slice processes exceed 85% of cluster worker capacity or queue depth exceeds 6 per pod."
```

---

## 3. Distributed Tracing & W3C Trace Context Specification

All asynchronous background tasks (video slicing, social publishing, chat velocity analysis) MUST propagate W3C `traceparent` headers.

```yaml
tracing_spec:
  standard: "W3C Trace Context (traceparent: 00-{trace_id}-{parent_id}-{trace_flags})"
  span_lifecycle:
    1_ingress_request:
      span_name: "POST /api/stream/connect"
      attributes:
        creator.id: "UUIDv7"
        stream.domain: "youtube.com | twitch.tv"
    2_video_slice_worker:
      span_name: "worker.ffmpeg.slice_and_encode"
      parent: "1_ingress_request"
      attributes:
        clip.duration_ms: 60000
        ffmpeg.preset: "veryfast"
        ffmpeg.threads: 2
    3_social_publisher:
      span_name: "publisher.external.oauth_upload"
      parent: "2_video_slice_worker"
      attributes:
        platform: "YOUTUBE_SHORTS | TIKTOK"
        upload.status: "SUCCESS | FAILED"
        upload.response_code: "200 | 401 | 422"
```

---

## 4. 3-Tier Health Check Endpoints

Streamly containers MUST expose three distinct health endpoints to orchestrators:

```yaml
health_probes:
  startup_probe:
    endpoint: "GET /api/health/startup"
    checks:
      - "Node.js runtime booted"
      - "FFmpeg binary discovered in PATH and executable"
      - "Database migrations up to date"
    failure_behavior: "Container killed and restarted after 3 failed attempts (10s interval)"

  liveness_probe:
    endpoint: "GET /api/health/liveness"
    checks:
      - "Event loop lag < 100ms"
      - "Process memory heap used < 85% of allocated cgroups ceiling"
    failure_behavior: "Container restarted immediately"

  readiness_probe:
    endpoint: "GET /api/health/readiness"
    checks:
      - "PostgreSQL database pool connection acquireable within 1000ms"
      - "Active FFmpeg child worker queue < max_concurrency (10)"
    failure_behavior: "Removed from load balancer ingress pool until healthy"
```

---

## 5. Deployment Topology, Zero-Downtime Rollouts & FinOps

```yaml
deployment_and_finops:
  topology:
    strategy: "Rolling Update with preStop hook & Blue/Green DDL defense"
    termination_grace_period_seconds: 30
    lifecycle:
      preStop:
        exec: "sleep 15; node scripts/drain-active-ffmpeg-jobs.js"
  finops_storage_lifecycle:
    temp_clip_storage:
      retention: "7 days"
      action: "Automatic S3 lifecycle transition to S3 Glacier Instant Retrieval after 48h, permanent purge after 7d"
    raw_chat_buffer:
      retention: "48 hours in Redis / Postgres hot partition, dropped upon stream session closure"
```
