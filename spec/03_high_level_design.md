# Streamly High-Level Design (HLD) & Distributed Architecture

This specification defines the macro architecture, quantitative capacity estimation, ingress load balancing, and single point of failure (SPOF) defense for Streamly Enterprise.

## 1. Macro Distributed Architecture

```mermaid
graph TD
    UserClient["Creator Studio / Viewer Client"] -->|"HTTPS / TLS 1.3"| EdgeCDN["Cloudflare Edge CDN / WAF"]
    EdgeCDN -->|"HTTP/2 Reverse Proxy"| IngressLB["Ingress Load Balancer (Least Connections)"]
    
    subgraph "Streamly Cluster (Kubernetes Pods)"
        IngressLB --> PodA["Streamly Pod A (Next.js Node.js)"]
        IngressLB --> PodB["Streamly Pod B (Next.js Node.js)"]
        IngressLB --> PodC["Streamly Pod N (Autoscaling Replica)"]
        
        subgraph "Internal Pod Architecture"
            PodA --> EdgeRoutes["Edge Route Handlers"]
            EdgeRoutes --> RateLimiter["Atomic Token Bucket Limiter"]
            EdgeRoutes --> WorkerPool["Bounded Worker Pool Semaphore (max 2 active)"]
            WorkerPool --> FFmpeg["FFmpeg Process Supervisor (-threads 2, -preset veryfast)"]
            EdgeRoutes --> SSEManager["SSE Broadcaster (Active OBS Streams)"]
        end
    end

    subgraph "Data & Distributed State Tier"
        EdgeRoutes --> RedisCluster["Redis Cluster (Token Bucket Lua & Event Streams)"]
        SSEManager --> OBSOverlay["OBS Studio Browser Source Overlays"]
        FFmpeg --> StorageVOD["Isolated Storage Tier (storage/vods/ and public/clips/)"]
    end
```

## 2. Quantitative Capacity Estimation & Back-of-the-Envelope Math

```yaml
capacity_estimation_and_math:
  traffic_projections:
    peak_active_creators: 500 concurrent live streams
    peak_concurrent_viewers: 250,000 aggregate viewers
    peak_qps_api: 15000 requests/sec across all endpoints
    chat_message_throughput: "25,000 msgs/sec aggregate during peak esports tournaments"
    tipping_qps: "150 tips/sec during peak raid events"
  equivalent_load_units_elu:
    formula: "ELU = QPS_read * 1 + QPS_write * 4 + QPS_transcode * 50"
    transcode_qps_calibration: "4 transcode QPS steady state peak (4 req/sec * 8s = 32 concurrent active jobs, within 40-worker cluster capacity of 20 pods * 2 workers)"
    calculation: "(12,000 * 1) + (2,800 * 4) + (4 * 50) = 12,000 + 11,200 + 200"
    total_elu: 23400 ELU
  storage_multiplier_and_growth:
    raw_vod_bitrate: "6 Mbps (1080p60 H.264)"
    hourly_storage_per_stream: "2.7 GB per hour"
    daily_stream_hours: "2,000 hours/day across platform"
    raw_daily_ingest: "5.4 TB/day"
    storage_multiplier: "5.5x"
    breakdown:
      raw_vod: "1.0x (5.4 TB)"
      hls_transcode_segments: "1.5x (8.1 TB)"
      vertical_9x16_cuts: "1.5x (8.1 TB)"
      audio_waveform_stems: "0.5x (2.7 TB)"
      backup_and_redundancy: "1.0x (5.4 TB)"
    total_daily_physical_storage: "29.7 TB/day"
    monthly_storage_tier: "891 TB/month (S3 Standard with 30-day Glacier transition)"
  latency_budgeting_hop_breakdown:
    target_p99_e2e: "85ms"
    hops:
      1_dns_and_tls_handshake: "12ms (Cloudflare Edge)"
      2_edge_to_ingress: "15ms (Private Peering Network)"
      3_token_bucket_eval: "1.5ms (In-Memory / Redis Lua)"
      4_domain_aggregate_processing: "18ms (Node libuv event loop)"
      5_sse_event_broadcast: "15ms (Internal Event Bus)"
      6_ingress_egress_transfer: "12ms"
      7_headroom_buffer: "11.5ms"
    total_budget: "85.0ms"
```

## 3. Ingress, Load Balancing & Traffic Resilience

```yaml
ingress_and_resilience:
  load_balancing_algorithm:
    primary: "Least Connections (routes requests to the pod with fewest active HTTP sockets)"
    fallback: "Weighted Round-Robin during health probe warmup"
    session_affinity: "None (Stateless Pod Architecture; all sessions validated via JWT/HMAC)"
  traffic_resilience:
    token_bucket_limits:
      tipping_endpoints: "120 req/min per IP (burst capacity 20)"
      video_slicing_endpoints: "30 req/min per IP (burst capacity 5)"
      stream_connection_endpoints: "30 req/min per IP (burst capacity 5)"
    circuit_breaker:
      consecutive_failures_threshold: 5
      error_rate_threshold: "50% over 10-second rolling window"
      reset_timeout: "15 seconds"
      half_open_trial_requests: 3
    load_shedding:
      mechanism: "Worker pool queue depth threshold >= 8 tasks"
      response: "HTTP 503 Service Unavailable with Retry-After: 5 header"
```

## 4. Single Point of Failure (SPOF) Invariant & Audit

```yaml
spof_audit_matrix:
  component_1_ingress_gateway:
    spof_risk: "Single ingress router failure brings down all traffic"
    mitigation: "Anycast DNS across multiple Cloudflare edge POPs; dual NGINX/Envoy ingress controllers in active-active topology"
    resilience_rating: "ZERO_SPOF"
  component_2_streamly_application_pods:
    spof_risk: "Container crash during FFmpeg transcode kills active user sessions"
    mitigation: "Horizontal Pod Autoscaling (HPA) min 3, max 20 replicas; stateless design; tasks decoupled into isolated child processes"
    resilience_rating: "ZERO_SPOF"
  component_3_redis_state_cluster:
    spof_risk: "Redis failure blocks rate limiting and event queues"
    mitigation: "Redis Sentinel active-passive failover with automatic in-memory LRU fallback on connection drop"
    resilience_rating: "ZERO_SPOF"
  component_4_storage_tier:
    spof_risk: "Local disk failure causes clip loss"
    mitigation: "Local ephemeral caching backed by automated asynchronous S3/GCS sync with cross-region replication"
    resilience_rating: "ZERO_SPOF"
```
