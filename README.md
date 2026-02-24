# 🎮 PSP Video Converter

A local web app that converts any video file into a **PSP-compatible MP4 format** (480×272, H.264 Baseline, AAC audio).

## Tech Stack

- **Frontend**: Next.js 15 (React) + Tailwind CSS (dark mode)
- **Backend**: Next.js API routes
- **Conversion**: FFmpeg via `fluent-ffmpeg` + `ffmpeg-static`
- **Progress**: Server-Sent Events (SSE) for real-time updates

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
git clone https://github.com/ghozilaaa/psp-converter.git
cd psp-converter
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Drop a video** — Drag & drop any video file onto the dropzone (or click to browse)
2. **Click Convert** — Press "Convert to PSP MP4" to start the conversion
3. **Download** — When done, click "Download PSP MP4" to save the converted file

## Output Format

- Resolution: 480×272 (letterboxed/pillarboxed to maintain aspect ratio)
- Video: H.264 Baseline profile, level 3.0, 1000k bitrate
- Audio: AAC-LC, 128k, 48000 Hz, stereo
- Container: MP4 with faststart

## Notes

- This is a **local-only** app — no authentication, no file size limits
- Uploaded files are stored in `uploads/` and converted files in `outputs/`
- Both directories are gitignored

## Docker (future use)

```bash
docker build -t psp-converter .
docker run -p 3000:3000 psp-converter
```
