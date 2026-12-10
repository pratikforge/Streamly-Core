import { describe, it, expect, beforeEach, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/connections/check/route";
import { ConnectionsSection } from "@/components/dashboard/ConnectionsSection";

describe("Connections & Platform Ingest Sync Engine (4-Tier TDD)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================
  // TIER 1: SPACE & TIME COMPLEXITY
  // ==========================================
  describe("Tier 1: Space & Time Complexity Testing", () => {
    it("should render ConnectionsSection within strict performance bounds (<150ms)", () => {
      const t0 = performance.now();
      const html = renderToString(
        React.createElement(ConnectionsSection, { creatorSlug: "casetoo" })
      );
      const duration = performance.now() - t0;

      expect(duration).toBeLessThan(150);
      expect(html).toContain("Connected Streaming Accounts &amp; Ingest Sync");
    });

    it("should process connection check request within bounded time", async () => {
      const t0 = performance.now();
      const req = new NextRequest("http://localhost:3000/api/connections/check?platform=obs");
      const res = await GET(req);
      const data = await res.json();
      const duration = performance.now() - t0;

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(duration).toBeLessThan(150);
    });
  });

  // ==========================================
  // TIER 2: DOMAIN LOGIC & ZERO-FAKE TESTING
  // ==========================================
  describe("Tier 2: Domain Logic & Zero-Fake Testing", () => {
    it("should return authentic redirect URLs and statuses for all 6 supported platforms", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check");
      const res = await GET(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.connections).toBeDefined();

      const { youtube, twitch, obs, kick, instagram, discord } = data.connections;

      expect(youtube.redirectUrl).toBe("https://studio.youtube.com/channel/live");
      expect(twitch.redirectUrl).toBe("https://dashboard.twitch.tv/stream-manager");
      expect(obs.redirectUrl).toContain("/overlay/alerts/casetoo");
      expect(kick.redirectUrl).toBe("https://kick.com/dashboard/stream");
      expect(instagram.redirectUrl).toBe("https://business.facebook.com/creatorstudio");
      expect(discord.redirectUrl).toBe("https://discord.com/channels/@me");
    });

    it("OBS overlay loopback connection should be marked CONNECTED with real latency", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check?platform=obs");
      const res = await GET(req);
      const data = await res.json();

      expect(data.connections.obs.status).toBe("CONNECTED");
      expect(data.connections.obs.handshakeOk).toBe(true);
      expect(data.connections.obs.latencyMs).toBeGreaterThanOrEqual(1);
    });

    it("POST /api/connections/check with credentials marks platform as CONNECTED with account identifier", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "youtube",
          creatorId: "casetoo",
          credentials: { handle: "@casetoo" },
        }),
      });

      const res = await POST(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.connections.youtube.status).toBe("CONNECTED");
      expect(data.connections.youtube.accountIdentifier).toBe("@casetoo");
      expect(data.connections.youtube.detail).toContain("Authenticated");
    });

    it("POST /api/connections/check with obs ping-obs broadcasts test alert successfully", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "obs",
          creatorId: "casetoo",
          action: "ping-obs",
        }),
      });

      const res = await POST(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.action).toBe("ping-obs");
      expect(data.connections.obs.status).toBe("CONNECTED");
    });

    it("ConnectionsSection markup should render authentic platform headers without fake simulation", () => {
      const html = renderToString(
        React.createElement(ConnectionsSection, { creatorSlug: "casetoo" })
      );

      expect(html).toContain("Connected Streaming Accounts &amp; Ingest Sync");
      expect(html).toContain("Check All Connections");
      expect(html).toContain("Active Ingestion Streams");
      expect(html).not.toMatch(/simulate/i);
      expect(html).not.toMatch(/fake/i);
    });
  });

  // ==========================================
  // TIER 3: UI & INTEGRATION TESTING
  // ==========================================
  describe("Tier 3: UI & Integration Testing", () => {
    it("Static inspection: ConnectionsSection must NOT import lucide-react (Rule 40)", () => {
      const compPath = path.resolve(
        import.meta.dirname,
        "../src/components/dashboard/ConnectionsSection.tsx"
      );
      const content = fs.readFileSync(compPath, "utf-8");

      expect(content).not.toContain('from "lucide-react"');
      expect(content).not.toContain("from 'lucide-react'");
    });

    it("Dashboard sidebar definition includes single-responsibility Connections tab", () => {
      const dashboardPath = path.resolve(
        import.meta.dirname,
        "../src/app/dashboard/page.tsx"
      );
      const content = fs.readFileSync(dashboardPath, "utf-8");

      expect(content).toContain('id: "CONNECTIONS"');
      expect(content).toContain('label: "Connections"');
      expect(content).toContain("<ConnectionsSection");
    });
  });

  // ==========================================
  // TIER 4: STRIDE & OWASP SECURITY TESTING
  // ==========================================
  describe("Tier 4: STRIDE & OWASP Security Testing", () => {
    it("POST /api/connections/check should reject requests missing platform parameter (HTTP 400 Problem Details)", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const res = await POST(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.title).toBe("Missing Platform Parameter");
      expect(data.detail).toContain("The 'platform' field is required");
    });

    it("POST /api/connections/check rejects invalid Discord webhook URLs (SSRF prevention)", async () => {
      const req = new NextRequest("http://localhost:3000/api/connections/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "discord",
          creatorId: "casetoo",
          action: "test-discord",
          credentials: { webhookUrl: "https://malicious-attacker.com/webhook" },
        }),
      });

      const res = await POST(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.title).toBe("Invalid Discord Webhook URL");
      expect(data.detail).toContain("Discord webhook must start with");
    });
  });
});
