import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/jobs";
import fs from "fs";
import path from "path";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;
  const job = getJob(id);

  if (!job || job.status !== "done") {
    return NextResponse.json({ error: "File not ready" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "outputs", `${id}_psp.mp4`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(filePath);
  const fileName = `${path.basename(job.originalName, path.extname(job.originalName))}_psp.mp4`;

  return new Response(fileBuffer, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Content-Length": String(fileBuffer.length),
    },
  });
}
