import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import path from "path";
import fs from "fs";

if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}

export function convertToPSP(
  inputPath: string,
  jobId: string,
  onProgress: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const outputDir = path.join(process.cwd(), "outputs");
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${jobId}_psp.mp4`);

    ffmpeg(inputPath)
      .videoCodec("libx264")
      .audioCodec("aac")
      .outputOptions([
        "-vf",
        "scale=480:272:force_original_aspect_ratio=decrease,pad=480:272:(ow-iw)/2:(oh-ih)/2",
        "-profile:v",
        "baseline",
        "-level",
        "3.0",
        "-pix_fmt",
        "yuv420p",
        "-b:v",
        "1000k",
        "-maxrate",
        "1200k",
        "-bufsize",
        "2000k",
        "-b:a",
        "128k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
      ])
      .on("progress", (progress) => {
        // Cap at 99 to avoid showing 100% before the file is fully written
        const percent = Math.min(Math.round(progress.percent ?? 0), 99);
        onProgress(percent);
      })
      .on("end", () => {
        onProgress(100);
        resolve(outputPath);
      })
      .on("error", (err) => {
        reject(err);
      })
      .save(outputPath);
  });
}
