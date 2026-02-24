import { NextRequest, NextResponse } from "next/server";
import formidable from "formidable";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { setJob } from "@/lib/jobs";
import { IncomingMessage } from "http";

// Max upload size: 2 GB (suitable for large video files on a local app)
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024;

export async function POST(req: NextRequest): Promise<NextResponse> {
  const uploadsDir = path.join(process.cwd(), "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });

  const jobId = uuidv4();

  // Convert NextRequest to a Node.js-like IncomingMessage for formidable
  const contentType = req.headers.get("content-type") || "";
  const contentLength = req.headers.get("content-length") || "";

  const arrayBuffer = await req.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Create a readable stream from the buffer
  const { Readable } = await import("stream");
  const readable = new Readable() as unknown as IncomingMessage;
  readable.push(buffer);
  readable.push(null);
  (readable as unknown as Record<string, unknown>).headers = {
    "content-type": contentType,
    "content-length": contentLength,
  };
  (readable as unknown as Record<string, unknown>).method = "POST";

  return new Promise((resolve) => {
    const form = formidable({
      uploadDir: uploadsDir,
      keepExtensions: true,
      maxFileSize: MAX_FILE_SIZE,
    });

    form.parse(readable, (err, _fields, files) => {
      if (err) {
        resolve(
          NextResponse.json({ error: "Upload failed: " + err.message }, { status: 500 })
        );
        return;
      }

      const fileArray = files.file;
      const file = Array.isArray(fileArray) ? fileArray[0] : fileArray;

      if (!file) {
        resolve(NextResponse.json({ error: "No file uploaded" }, { status: 400 }));
        return;
      }

      const originalName = file.originalFilename || "video";
      const ext = path.extname(originalName) || ".mp4";
      const newPath = path.join(uploadsDir, `${jobId}_original${ext}`);

      fs.renameSync(file.filepath, newPath);

      setJob({
        id: jobId,
        status: "pending",
        progress: 0,
        inputPath: newPath,
        outputPath: path.join(process.cwd(), "outputs", `${jobId}_psp.mp4`),
        originalName,
      });

      resolve(NextResponse.json({ jobId }));
    });
  });
}
