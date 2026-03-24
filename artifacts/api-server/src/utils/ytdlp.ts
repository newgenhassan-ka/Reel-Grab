import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export type VideoFormat = {
  quality: string;
  url: string;
  size?: string;
  ext: string;
  isAudio: boolean;
};

export type VideoInfo = {
  title: string;
  thumbnail: string;
  platform: string;
  duration?: number;
  formats: VideoFormat[];
};

export function detectPlatform(url: string): string | null {
  if (/tiktok\.com/i.test(url)) return "tiktok";
  if (/instagram\.com/i.test(url)) return "instagram";
  if (/facebook\.com|fb\.watch/i.test(url)) return "facebook";
  return null;
}

export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fetchVideoInfo(url: string): Promise<VideoInfo> {
  const platform = detectPlatform(url);
  if (!platform) {
    throw new Error("Unsupported platform. Only TikTok, Instagram, and Facebook are supported.");
  }

  let jsonOutput: string;
  try {
    const { stdout } = await execAsync(
      `yt-dlp --no-playlist --dump-json "${url.replace(/"/g, '\\"')}"`,
      { timeout: 30000 }
    );
    jsonOutput = stdout;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("private") || msg.includes("login") || msg.includes("not available")) {
      throw new Error("This video is private or unavailable. Only public videos can be downloaded.");
    }
    throw new Error("Failed to fetch video info. The video may be private or unavailable.");
  }

  let info: Record<string, unknown>;
  try {
    info = JSON.parse(jsonOutput);
  } catch {
    throw new Error("Failed to parse video info from yt-dlp.");
  }

  const title = (info.title as string) || "Untitled Video";
  const thumbnail = (info.thumbnail as string) || "";
  const duration = typeof info.duration === "number" ? info.duration : undefined;

  const rawFormats = (info.formats as Record<string, unknown>[]) || [];

  const seenQualities = new Set<string>();
  const formats: VideoFormat[] = [];

  const sorted = [...rawFormats].sort((a, b) => {
    const ha = typeof a.height === "number" ? (a.height as number) : 0;
    const hb = typeof b.height === "number" ? (b.height as number) : 0;
    return hb - ha;
  });

  for (const fmt of sorted) {
    const ext = (fmt.ext as string) || "mp4";
    const vcodec = (fmt.vcodec as string) || "";
    const acodec = (fmt.acodec as string) || "";
    const url = (fmt.url as string) || "";
    if (!url || url.startsWith("manifest")) continue;

    const isAudioOnly = vcodec === "none" && acodec !== "none";
    const isVideoOnly = acodec === "none" && vcodec !== "none";

    if (isAudioOnly) {
      const quality = "Audio Only";
      if (!seenQualities.has(quality)) {
        seenQualities.add(quality);
        const filesize = typeof fmt.filesize === "number" ? formatBytes(fmt.filesize as number) : "";
        formats.push({ quality, url, size: filesize, ext: ext === "none" ? "m4a" : ext, isAudio: true });
      }
      continue;
    }

    if (isVideoOnly) continue;

    const height = typeof fmt.height === "number" ? (fmt.height as number) : null;
    const quality = height ? `${height}p` : ext.toUpperCase();
    if (seenQualities.has(quality)) continue;
    seenQualities.add(quality);

    const filesize = typeof fmt.filesize === "number" ? formatBytes(fmt.filesize as number) : "";
    formats.push({ quality, url, size: filesize, ext, isAudio: false });

    if (formats.filter((f) => !f.isAudio).length >= 4) break;
  }

  if (formats.length === 0) {
    const fallbackUrl = (info.url as string) || (rawFormats[0]?.url as string) || "";
    if (fallbackUrl) {
      formats.push({ quality: "Best", url: fallbackUrl, ext: "mp4", isAudio: false });
    } else {
      throw new Error("No downloadable formats found for this video.");
    }
  }

  return { title, thumbnail, platform, duration, formats };
}
