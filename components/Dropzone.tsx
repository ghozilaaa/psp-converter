"use client";

import { useRef, useState, DragEvent, ChangeEvent } from "react";

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export default function Dropzone({ onFileSelect, disabled }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setFileName(file.name);
    onFileSelect(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`
        border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
        ${dragging ? "border-green-500 bg-green-500/10" : "border-gray-700 bg-gray-900"}
        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-green-500 hover:bg-gray-800"}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*,.avi,.mkv,.mov,.wmv,.flv,.webm,.mp4"
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-3">
        <span className="text-4xl">🎬</span>
        {fileName ? (
          <p className="text-green-400 font-medium">{fileName}</p>
        ) : (
          <>
            <p className="text-gray-300 font-medium">
              Drag &amp; drop a video file here
            </p>
            <p className="text-gray-500 text-sm">or click to browse</p>
            <p className="text-gray-600 text-xs">
              Supports MP4, AVI, MKV, MOV, WMV, FLV, WebM and more
            </p>
          </>
        )}
      </div>
    </div>
  );
}
