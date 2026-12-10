import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { probeVideoMetadata } from "@/lib/ffmpegClipper";

export interface VodListItem {
  id: string;
  filename: string;
  displayName: string;
  vodPath: string;
  url: string;
  fileSizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  mimeType: string;
  uploadedAt: string;
  status: "ready" | "error";
}

const ALLOWED_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".mkv"]);

export async function GET() {
  try {
    const uploadDir = path.resolve(process.cwd(), "public", "uploads", "vods");
    if (!fs.existsSync(uploadDir)) {
      return NextResponse.json({ vods: [] });
    }

    const entries = fs.readdirSync(uploadDir, { withFileTypes: true });
    const videoFiles = entries.filter(
      (entry) =>
        entry.isFile() &&
        ALLOWED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    );

    const vods: VodListItem[] = await Promise.all(
      videoFiles.map(async (entry) => {
        const fullPath = path.resolve(uploadDir, entry.name);
        const stat = fs.statSync(fullPath);
        const ext = path.extname(entry.name).toLowerCase();
        const id = path.basename(entry.name, ext);

        let durationSec = 0;
        let width = 0;
        let height = 0;
        let status: "ready" | "error" = "ready";

        try {
          const meta = await probeVideoMetadata(fullPath);
          durationSec = Math.round(meta.duration * 10) / 10;
          width = meta.width;
          height = meta.height;
        } catch {
          status = stat.size > 0 ? "ready" : "error";
        }

        return {
          id,
          filename: entry.name,
          displayName: entry.name,
          vodPath: `/uploads/vods/${entry.name}`,
          url: `/uploads/vods/${entry.name}`,
          fileSizeBytes: stat.size,
          durationSec,
          width,
          height,
          mimeType: ext === ".webm" ? "video/webm" : "video/mp4",
          uploadedAt: stat.mtime.toISOString(),
          status,
        };
      })
    );

    vods.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    return NextResponse.json({ vods });
  } catch (err: any) {
    console.error("[api/stream/vods] Failed to list VODs:", err?.message || err);
    return NextResponse.json(
      { vods: [], error: err?.message || "Failed to list uploaded VODs" },
      { status: 500 }
    );
  }
}
