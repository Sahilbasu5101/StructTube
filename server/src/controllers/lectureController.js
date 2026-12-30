import crypto from "crypto";
import { LectureRequest } from "../models/LectureRequest.js";
import { getDbStatus } from "../config/db.js";

const memoryLectures = [];

function extractYoutubeVideoId(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^(www\.|m\.)/i, "").toLowerCase();

    let candidate = null;
    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] || null;
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        candidate = parsed.searchParams.get("v");
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (
          parts.length >= 2 &&
          ["embed", "shorts", "live", "v"].includes(parts[0])
        ) {
          candidate = parts[1];
        }
      }
    }

    return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate)
      ? candidate
      : null;
  } catch {
    return null;
  }
}

function isValidYoutubeUrl(rawUrl) {
  return Boolean(extractYoutubeVideoId(rawUrl));
}

async function fetchYoutubeOEmbed(videoId) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`
    )}&format=json`;
    const res = await fetch(oembedUrl, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: typeof data?.title === "string" ? data.title.trim() : "",
      author:
        typeof data?.author_name === "string" ? data.author_name.trim() : "",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function buildStructuredLecturePayload(videoId, meta) {
  const title = meta?.title || `YouTube Lecture (${videoId})`;
  const course = meta?.author || "Imported from YouTube";

  return {
    id: `yt-${videoId}`,
    title,
    course,
    youtubeUrl: `https://www.youtube.com/embed/${videoId}`,
    durationLabel: "Live import",
    lengthType: "medium",
    progressPercent: 0,
    chapters: [
      {
        id: `${videoId}-ch-1`,
        title: "Introduction & Core Context",
        startTime: "00:00",
        duration: "Part 1",
        completed: false,
      },
      {
        id: `${videoId}-ch-2`,
        title: "Main Concept Breakdown",
        startTime: "08:00",
        duration: "Part 2",
        completed: false,
      },
      {
        id: `${videoId}-ch-3`,
        title: "Worked Example & Intuition",
        startTime: "18:00",
        duration: "Part 3",
        completed: false,
      },
      {
        id: `${videoId}-ch-4`,
        title: "Key Takeaways & Revision",
        startTime: "28:00",
        duration: "Part 4",
        completed: false,
      },
    ],
    aiSummaryPoints: [
      `Imported "${title}" by ${course} into your distraction-free StructTube workspace.`,
      "Use the Notepad tab to capture timestamped insights — notes auto-save per video ID.",
      "Mark each chapter section complete to track progress in the segmented mastery bar.",
      "Once GEMINI_API_KEY + transcript extraction are connected in server/.env, real AI summaries & quizzes replace these starter points automatically.",
    ],
    quizzes: [
      {
        id: `${videoId}-q-1`,
        question: `What is the best first step while studying "${title}"?`,
        options: [
          "Write the core problem statement in your Notepad before jumping ahead",
          "Watch at 3x speed without pausing",
          "Skip examples completely",
          "Switch tabs every two minutes",
        ],
        correctIndex: 0,
        explanation:
          "Active recall and noting the core goal first significantly improves retention during long lectures.",
      },
      {
        id: `${videoId}-q-2`,
        question:
          "Which study habit helps convert this video into exam-ready memory?",
        options: [
          "Passive re-watching only",
          "Checking off chapters and summarizing each part in your own words",
          "Copying raw transcript word-for-word",
          "Closing notes right after the video ends",
        ],
        correctIndex: 1,
        explanation:
          "Chunking a lecture into chapters and writing concise summaries forces deeper conceptual processing.",
      },
    ],
  };
}

export async function resolveYoutubeLecture(req, res, next) {
  try {
    const rawUrl = String(req.body?.url || "").trim();
    const videoId = extractYoutubeVideoId(rawUrl);

    if (!videoId) {
      return res.status(400).json({
        message: "Please paste a valid YouTube lecture URL.",
      });
    }

    // Free zero-API-key metadata lookup via YouTube oEmbed
    const meta = await fetchYoutubeOEmbed(videoId);
    const lecture = buildStructuredLecturePayload(videoId, meta);

    return res.status(200).json({
      lecture,
      videoId,
      metadataSource: meta ? "oembed" : "fallback",
    });
  } catch (error) {
    next(error);
  }
}

export async function createLectureRequest(req, res, next) {
  try {
    const url = String(req.body?.url || "").trim();
    if (!url || !isValidYoutubeUrl(url)) {
      return res.status(400).json({
        message: "Please paste a valid YouTube lecture URL.",
      });
    }

    const payload = {
      url,
      title: "Structured Lecture Plan",
      status: "ready",
      chaptersCount: 12,
      estimatedDuration: "4h 52m",
    };

    if (getDbStatus()) {
      const created = await LectureRequest.create(payload);
      return res.status(201).json({
        message: "Lecture structured into 12 chapters.",
        lecture: created,
        storage: "mongodb",
      });
    }

    const created = {
      id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryLectures.unshift(created);

    return res.status(201).json({
      message: "Lecture structured into 12 chapters.",
      lecture: created,
      storage: "memory",
    });
  } catch (error) {
    next(error);
  }
}

export async function listLectureRequests(_req, res, next) {
  try {
    if (getDbStatus()) {
      const items = await LectureRequest.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
      return res.json({ items, storage: "mongodb" });
    }
    return res.json({ items: memoryLectures.slice(0, 10), storage: "memory" });
  } catch (error) {
    next(error);
  }
}
