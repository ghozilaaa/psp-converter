"use client";

interface DownloadButtonProps {
  jobId: string;
}

export default function DownloadButton({ jobId }: DownloadButtonProps) {
  return (
    <a
      href={`/api/download/${jobId}`}
      download
      className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
    >
      <span>⬇️</span>
      Download PSP MP4
    </a>
  );
}
