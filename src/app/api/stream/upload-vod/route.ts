import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  return NextResponse.json({
    status: "OK",
    endpoint: "/api/stream/upload-vod",
    description: "Accepts multipart/form-data video file uploads and saves them to public/video/uploads/.",
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") || formData.get("video");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "No video file provided. Send a multipart/form-data field named 'file' or 'video'.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Uploaded file is empty.",
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "video", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const safeBaseName = (file.name || "uploaded_vod.mp4").replace(/[^a-zA-Z0-9_.-]/g, "_");
    const filename = `${Date.now()}_${safeBaseName}`;
    const targetPath = path.join(uploadDir, filename);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(targetPath, buffer);

    const videoPath = `/video/uploads/${filename}`;

    return NextResponse.json({
      success: true,
      videoPath,
      filename,
      originalName: file.name,
      size: file.size,
      type: file.type || "video/mp4",
    });
  } catch (err: any) {
    console.error("[api/stream/upload-vod] Upload error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to upload video file.",
      },
      { status: 500 }
    );
  }
}
