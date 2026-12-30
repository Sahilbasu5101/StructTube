import type { Lecture } from "../types/app";

const CUSTOM_LECTURES_KEY = "structtube_custom_lectures";

/**
 * Extracts an 11-character YouTube video ID from watch, youtu.be, embed,
 * or shorts URLs (or a bare 11-char ID). Returns null if invalid.
 */
export function extractYoutubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^(www\.|m\.)/i, "").toLowerCase();

    let candidate: string | null = null;

    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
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

export function buildLectureFromVideoId(
  videoId: string,
  meta?: { title?: string; author?: string }
): Lecture {
  const title = meta?.title?.trim() || `YouTube Lecture (${videoId})`;
  const course = meta?.author?.trim() || "Imported from YouTube";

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
      "Connect GEMINI_API_KEY + transcript extraction in the backend later to auto-populate real AI summaries & quizzes for this lecture.",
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

export function loadCustomLectures(): Lecture[] {
  try {
    const raw = localStorage.getItem(CUSTOM_LECTURES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Lecture[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomLecture(lecture: Lecture): Lecture[] {
  const existing = loadCustomLectures().filter((item) => item.id !== lecture.id);
  const next = [lecture, ...existing].slice(0, 15);
  try {
    localStorage.setItem(CUSTOM_LECTURES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  return next;
}

export async function resolveYoutubeLecture(rawInput: string): Promise<{
  videoId: string;
  lecture: Lecture;
  metadataSource: "oembed" | "fallback";
}> {
  const videoId = extractYoutubeVideoId(rawInput);
  if (!videoId) {
    throw new Error(
      "Please paste a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...)."
    );
  }

  try {
    const res = await fetch("/api/lectures/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `https://www.youtube.com/watch?v=${videoId}` }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        lecture?: Lecture;
        metadataSource?: "oembed" | "fallback";
      };
      if (data?.lecture?.id) {
        saveCustomLecture(data.lecture);
        return {
          videoId,
          lecture: data.lecture,
          metadataSource: data.metadataSource ?? "oembed",
        };
      }
    }
  } catch {
    // Backend offline — gracefully build local temporary lecture so flow still works
  }

  const fallback = buildLectureFromVideoId(videoId);
  saveCustomLecture(fallback);
  return { videoId, lecture: fallback, metadataSource: "fallback" };
}
