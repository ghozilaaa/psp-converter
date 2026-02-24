"use client";

import { useState } from "react";
import Dropzone from "@/components/Dropzone";
import ProgressBar from "@/components/ProgressBar";
import DownloadButton from "@/components/DownloadButton";

type AppStatus =
  | "idle"
  | "uploading"
  | "converting"
  | "done"
  | "error";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<AppStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const isWorking = status === "uploading" || status === "converting";

  const handleConvert = async () => {
    if (!file) return;

    setStatus("uploading");
    setProgress(0);
    setErrorMsg("");

    try {
      // Step 1: Upload
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("Upload failed");
      }

      const { jobId: id } = (await uploadRes.json()) as { jobId: string };
      setJobId(id);

      // Step 2: Start conversion
      setStatus("converting");
      const convertRes = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: id }),
      });

      if (!convertRes.ok) {
        throw new Error("Failed to start conversion");
      }

      // Step 3: Listen for progress via SSE
      const eventSource = new EventSource(`/api/progress/${id}`);

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data as string) as {
          progress: number;
          status: string;
          error?: string;
        };

        setProgress(data.progress);

        if (data.status === "done") {
          setStatus("done");
          eventSource.close();
        } else if (data.status === "error") {
          setStatus("error");
          setErrorMsg(data.error || "Conversion failed");
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        setStatus("error");
        setErrorMsg("Connection lost during conversion");
        eventSource.close();
      };
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-800 flex flex-col gap-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-100 flex items-center justify-center gap-2">
            🎮 PSP Video Converter
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Convert any video to PSP-compatible MP4
          </p>
        </div>

        {/* Dropzone */}
        <Dropzone onFileSelect={setFile} disabled={isWorking} />

        {/* Convert Button */}
        <button
          onClick={handleConvert}
          disabled={!file || isWorking}
          className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {isWorking ? "Processing..." : "Convert to PSP MP4"}
        </button>

        {/* Progress Bar */}
        {(status === "converting" || status === "done") && (
          <ProgressBar progress={progress} />
        )}

        {/* Status Messages */}
        {status === "uploading" && (
          <p className="text-center text-blue-400 text-sm">Uploading...</p>
        )}
        {status === "converting" && progress < 100 && (
          <p className="text-center text-yellow-400 text-sm">Converting...</p>
        )}
        {status === "done" && (
          <p className="text-center text-green-400 text-sm font-medium">
            Done! ✅
          </p>
        )}
        {status === "error" && (
          <p className="text-center text-red-400 text-sm">
            ❌ Error: {errorMsg}
          </p>
        )}

        {/* Download Button */}
        {status === "done" && jobId && (
          <div className="flex justify-center">
            <DownloadButton jobId={jobId} />
          </div>
        )}
      </div>
    </main>
  );
}
