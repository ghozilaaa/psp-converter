import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/jobs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;

  const encoder = new TextEncoder();

  let intervalId: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (data: object) => {
        const message = `data: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(message));
      };

      // Poll job status every 500ms
      intervalId = setInterval(() => {
        const job = getJob(id);

        if (!job) {
          sendEvent({ error: "Job not found" });
          clearInterval(intervalId!);
          controller.close();
          return;
        }

        sendEvent({ progress: job.progress, status: job.status });

        if (job.status === "done" || job.status === "error") {
          clearInterval(intervalId!);
          controller.close();
        }
      }, 500);
    },
    cancel() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
