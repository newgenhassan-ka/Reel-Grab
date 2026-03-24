import { Router, type IRouter, type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import { db } from "@workspace/db";
import { downloadHistoryTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import {
  FetchVideoInfoBody,
  FetchVideoInfoResponse,
  GetDownloadHistoryResponse,
} from "@workspace/api-zod";
import { fetchVideoInfo, validateUrl, detectPlatform } from "../utils/ytdlp.js";

const router: IRouter = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "rate_limit", message: "Too many requests. Please wait a minute before trying again." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/info", limiter, async (req: Request, res: Response) => {
  const parsed = FetchVideoInfoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request", message: "A valid URL is required." });
    return;
  }

  const { url } = parsed.data;

  if (!validateUrl(url)) {
    res.status(400).json({ error: "invalid_url", message: "Please enter a valid URL." });
    return;
  }

  const platform = detectPlatform(url);
  if (!platform) {
    res.status(400).json({
      error: "unsupported_platform",
      message: "Only TikTok, Instagram, and Facebook URLs are supported.",
    });
    return;
  }

  try {
    const info = await fetchVideoInfo(url);

    try {
      await db.insert(downloadHistoryTable).values({
        url,
        platform: info.platform,
        title: info.title,
      });
    } catch (dbErr) {
      req.log.error({ err: dbErr }, "Failed to save download history");
    }

    const response = FetchVideoInfoResponse.parse(info);
    res.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch video info.";
    req.log.error({ err }, "Error fetching video info");

    if (
      message.includes("private") ||
      message.includes("unavailable") ||
      message.includes("login")
    ) {
      res.status(400).json({ error: "private_video", message });
      return;
    }

    if (message.includes("Unsupported platform")) {
      res.status(400).json({ error: "unsupported_platform", message });
      return;
    }

    res.status(500).json({ error: "fetch_failed", message });
  }
});

router.get("/history", async (req: Request, res: Response) => {
  try {
    const items = await db
      .select()
      .from(downloadHistoryTable)
      .orderBy(desc(downloadHistoryTable.createdAt))
      .limit(20);

    const response = GetDownloadHistoryResponse.parse({
      items: items.map((item) => ({
        ...item,
        title: item.title ?? undefined,
        createdAt: item.createdAt.toISOString(),
      })),
    });

    res.json(response);
  } catch (err) {
    req.log.error({ err }, "Error fetching download history");
    res.status(500).json({ error: "db_error", message: "Failed to fetch download history." });
  }
});

export default router;
