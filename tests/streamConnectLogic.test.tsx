import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as streamConnectHandler } from "@/app/api/stream/connect/route";
import { POST as vodUploadHandler } from "@/app/api/stream/upload-vod/route";
import { GET as livenessHandler } from "@/app/api/health/liveness/route";
import { GET as readinessHandler } from "@/app/api/health/readiness/route";
import { workerPool } from "@/lib/workerPool";

describe("Type 2: Domain Logic Testing (M03 & M05)", () => {
  describe("SSRF-Hardened Stream Connect API", () => {
    it("rejects non-HTTPS schemes with HTTP 400 SSRF Blocked", async () => {
      const req = new NextRequest("http://localhost:3000/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "http://169.254.169.254/latest/meta-data" }),
      });

      const res = await streamConnectHandler(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.error).toContain("SSRF Blocked");
    });

    it("rejects localhost loopback URL with HTTP 400 SSRF Blocked", async () => {
      const req = new NextRequest("http://localhost:3000/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "http://127.0.0.1:8080" }),
      });

      const res = await streamConnectHandler(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.error).toContain("SSRF Blocked");
    });

    it("rejects untrusted domains not in whitelist with HTTP 400", async () => {
      const req = new NextRequest("http://localhost:3000/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://attacker-controlled-site.com/stream" }),
      });

      const res = await streamConnectHandler(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.error).toContain("SSRF Blocked");
      expect(data.error).toContain("attacker-controlled-site.com");
    });

    it("accepts valid YouTube live stream URL and extracts metadata", async () => {
      const req = new NextRequest("http://localhost:3000/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }),
      });

      const res = await streamConnectHandler(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.platform).toBe("youtube");
      expect(data.identifier).toBe("dQw4w9WgXcQ");
      expect(data.normalizedUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    });

    it("accepts valid Twitch channel URL and normalizes it", async () => {
      const req = new NextRequest("http://localhost:3000/api/stream/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://www.twitch.tv/shroud" }),
      });

      const res = await streamConnectHandler(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.platform).toBe("twitch");
      expect(data.identifier).toBe("shroud");
      expect(data.normalizedUrl).toBe("https://www.twitch.tv/shroud");
    });
  });

  describe("Magic Byte VOD Upload Verification", () => {
    it("rejects text/html file disguised with video/mp4 MIME type", async () => {
      const fakeHtmlPayload = "<!DOCTYPE html><html><body><h1>Malicious Payload</h1></body></html>";
      const file = new File([fakeHtmlPayload], "video.mp4", { type: "video/mp4" });
      const formData = new FormData();
      formData.append("file", file);

      const req = new NextRequest("http://localhost:3000/api/stream/upload-vod", {
        method: "POST",
        body: formData,
      });

      const res = await vodUploadHandler(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain("Invalid video file signature");
    });

    it("accepts binary buffer containing valid MP4 'ftyp' magic bytes", async () => {
      // 32-byte header with 'ftyp' at offset 4
      const mp4Header = Buffer.alloc(64);
      mp4Header.writeUInt32BE(0x00000020, 0); // box size
      mp4Header.write("ftypisom", 4, "ascii"); // ftyp + major brand

      const file = new File([mp4Header], "valid_stream.mp4", { type: "video/mp4" });
      const formData = new FormData();
      formData.append("file", file);

      const req = new NextRequest("http://localhost:3000/api/stream/upload-vod", {
        method: "POST",
        body: formData,
      });

      const res = await vodUploadHandler(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.videoPath).toMatch(/^\/uploads\/vods\/[a-f0-9-]+\.mp4$/);
    });
  });

  describe("Health Probes (/livez & /readyz)", () => {
    it("/api/health/liveness returns HTTP 200 with uptime and status ALIVE", async () => {
      const res = await livenessHandler();
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.status).toBe("ALIVE");
      expect(typeof data.uptime).toBe("number");
      expect(data.uptime).toBeGreaterThanOrEqual(0);
    });

    it("/api/health/readiness returns HTTP 200 when worker pool can accept tasks", async () => {
      const res = await readinessHandler();
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.status).toBe("READY");
      expect(data.pool).toBeDefined();
    });

    it("/api/health/readiness returns HTTP 503 SHEDDING_LOAD when pool is saturated", async () => {
      vi.spyOn(workerPool, "canAccept").mockReturnValue(false);

      const res = await readinessHandler();
      const data = await res.json();

      expect(res.status).toBe(503);
      expect(data.status).toBe("SHEDDING_LOAD");
      expect(res.headers.get("Retry-After")).toBe("5");

      vi.restoreAllMocks();
    });
  });
});
