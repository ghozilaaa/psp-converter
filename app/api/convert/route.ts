import { NextRequest, NextResponse } from "next/server";
import { getJob, updateJob } from "@/lib/jobs";
import { convertToPSP } from "@/lib/ffmpeg";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.json();
  const { jobId } = body as { jobId: string };

  if (!jobId) {
    return NextResponse.json({ error: "jobId is required" }, { status: 400 });
  }

  const job = getJob(jobId);
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  // Start conversion asynchronously (non-blocking)
  updateJob(jobId, { status: "converting", progress: 0 });

  convertToPSP(job.inputPath, jobId, (percent) => {
    updateJob(jobId, { progress: percent });
  })
    .then((outputPath) => {
      updateJob(jobId, { status: "done", progress: 100, outputPath });
    })
    .catch((err: Error) => {
      updateJob(jobId, { status: "error", error: err.message });
    });

  return NextResponse.json({ jobId });
}
