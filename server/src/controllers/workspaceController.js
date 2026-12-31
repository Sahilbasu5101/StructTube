import crypto from "crypto";
import { getDbStatus } from "../config/db.js";
import { StudyProgress } from "../models/StudyProgress.js";
import { SavedLecture } from "../models/SavedLecture.js";

const memoryWorkspace = new Map();
const memorySavedLectures = new Map(); // userId -> Map<videoId, lecture>

const KNOWN_LECTURE_VIDEOS = {
  "lec-backprop": {
    lectureId: "lec-backprop",
    videoId: "Ilg3gGewQ5U",
    title: "Backpropagation & Gradient Flow Explained Visually",
    course: "Deep Learning Fundamentals · CS231",
    thumbnailUrl: "https://i.ytimg.com/vi/Ilg3gGewQ5U/hqdefault.jpg",
    durationLabel: "42:18",
  },
  "lec-dsa-dp": {
    lectureId: "lec-dsa-dp",
    videoId: "oBt53YbR9Kk",
    title: "Dynamic Programming: Memoization vs Tabulation",
    course: "DSA Mastery Series",
    thumbnailUrl: "https://i.ytimg.com/vi/oBt53YbR9Kk/hqdefault.jpg",
    durationLabel: "1h 18m",
  },
};

function buildYoutubeThumbnail(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function extractVideoIdFromAny(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  if (value.startsWith("yt-") && /^[A-Za-z0-9_-]{11}$/.test(value.slice(3))) {
    return value.slice(3);
  }
  const embedMatch = value.match(/\/embed\/([A-Za-z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  const watchMatch = value.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  return value.replace(/^yt-/, "").slice(0, 32);
}

function normalizeVideoEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const videoId = extractVideoIdFromAny(raw.videoId || raw.lectureId || "");
  if (!videoId) return null;

  const lectureId = String(raw.lectureId || `yt-${videoId}`).trim().slice(0, 120);
  const title =
    String(raw.title || `YouTube Lecture (${videoId})`).trim().slice(0, 240);
  const course =
    String(raw.course || "Imported from YouTube").trim().slice(0, 140);
  const durationLabel =
    String(raw.durationLabel || "Live import").trim().slice(0, 40);
  const thumbnailUrl =
    String(raw.thumbnailUrl || "").trim().slice(0, 400) ||
    buildYoutubeThumbnail(videoId);
  const addedAt =
    typeof raw.addedAt === "string" && raw.addedAt
      ? raw.addedAt
      : new Date().toISOString();

  return {
    lectureId,
    videoId,
    title,
    course,
    thumbnailUrl,
    durationLabel,
    addedAt,
  };
}

function toPlainObject(value) {
  if (!value) return {};
  if (value instanceof Map) {
    return Object.fromEntries(
      Array.from(value.entries()).map(([k, v]) => [
        k,
        v && typeof v.toObject === "function" ? v.toObject() : v,
      ])
    );
  }
  return value;
}

function serializePlaylist(rawPlaylist, playbackMap) {
  const pl =
    rawPlaylist && typeof rawPlaylist.toObject === "function"
      ? rawPlaylist.toObject()
      : rawPlaylist;

  let videos = Array.isArray(pl.videos)
    ? pl.videos.map(normalizeVideoEntry).filter(Boolean)
    : [];

  // Backward-compatible migration if older record only stored lectureIds
  if (videos.length === 0 && Array.isArray(pl.lectureIds) && pl.lectureIds.length > 0) {
    videos = pl.lectureIds
      .map((lecId) => {
        if (KNOWN_LECTURE_VIDEOS[lecId]) {
          return {
            ...KNOWN_LECTURE_VIDEOS[lecId],
            addedAt: pl.updatedAt || new Date().toISOString(),
          };
        }
        const vid = extractVideoIdFromAny(lecId);
        if (!vid) return null;
        return normalizeVideoEntry({ lectureId: lecId, videoId: vid });
      })
      .filter(Boolean);
  }

  // Dedupe by videoId while preserving order
  const seen = new Set();
  videos = videos.filter((v) => {
    if (seen.has(v.videoId)) return false;
    seen.add(v.videoId);
    return true;
  });

  const completedCount = videos.filter(
    (v) => playbackMap?.[v.videoId]?.completed
  ).length;

  return {
    id: pl.id,
    title: pl.title,
    subject: pl.subject || "General",
    description: pl.description || "",
    videos,
    lectureIds: videos.map((v) => v.lectureId),
    lectureCount: videos.length,
    completedCount,
    updatedAt: pl.updatedAt || new Date().toISOString(),
  };
}

function buildDefaultWorkspace(userId) {
  const now = new Date().toISOString();
  return {
    userId,
    profile: {
      handle: "@learner.studies",
      bio: "Building consistency one structured lecture at a time.",
      quote: "Small daily blocks beat last-night marathons.",
    },
    completedChapters: {
      "lec-backprop": ["ch-1", "ch-2", "ch-3"],
      "lec-dsa-dp": ["dp-1"],
    },
    notesByLecture: {},
    studyActivity: {},
    playlistsInitialized: true,
    playlists: [
      {
        id: "pl-1",
        title: "Deep Learning Fundamentals",
        subject: "AI / ML",
        description: "Core neural network intuition and gradient descent.",
        videos: [{ ...KNOWN_LECTURE_VIDEOS["lec-backprop"], addedAt: now }],
        lectureIds: ["lec-backprop"],
        lectureCount: 1,
        completedCount: 0,
        updatedAt: now,
      },
      {
        id: "pl-2",
        title: "DSA Interview Sprint",
        subject: "Algorithms",
        description: "High-yield problem solving patterns for interviews.",
        videos: [{ ...KNOWN_LECTURE_VIDEOS["lec-dsa-dp"], addedAt: now }],
        lectureIds: ["lec-dsa-dp"],
        lectureCount: 1,
        completedCount: 0,
        updatedAt: now,
      },
      {
        id: "pl-3",
        title: "Operating Systems Revision",
        subject: "Core CS",
        description: "Processes, threads, scheduling, and memory concepts.",
        videos: [],
        lectureIds: [],
        lectureCount: 0,
        completedCount: 0,
        updatedAt: now,
      },
    ],
    history: [],
    playbackProgress: {},
    notifications: [
      {
        id: "nt-1",
        title: "Welcome to StructTube! Start your first structured lecture.",
        timeAgo: "Just now",
        read: false,
      },
      {
        id: "nt-2",
        title: "Tip: Use Dock tools right on desktop for side-by-side notes.",
        timeAgo: "1h ago",
        read: false,
      },
    ],
  };
}

function serializeWorkspace(doc, isMongo) {
  const playbackMap = toPlainObject(doc.playbackProgress);
  const playlists = (doc.playlists || []).map((pl) =>
    serializePlaylist(pl, playbackMap)
  );
  const history = (doc.history || [])
    .map((item) =>
      normalizeVideoEntry(
        item && typeof item.toObject === "function" ? item.toObject() : item
      )
    )
    .filter(Boolean);

  return {
    userId: doc.userId,
    profile:
      doc.profile && typeof doc.profile.toObject === "function"
        ? doc.profile.toObject()
        : doc.profile,
    completedChapters: isMongo
      ? Object.fromEntries(doc.completedChapters || new Map())
      : doc.completedChapters || {},
    notesByLecture: isMongo
      ? Object.fromEntries(doc.notesByLecture || new Map())
      : doc.notesByLecture || {},
    studyActivity: isMongo
      ? Object.fromEntries(doc.studyActivity || new Map())
      : doc.studyActivity || {},
    playlistsInitialized: doc.playlistsInitialized !== false,
    playlists,
    history,
    playbackProgress: playbackMap,
    notifications: (doc.notifications || []).map((nt) =>
      nt && typeof nt.toObject === "function" ? nt.toObject() : nt
    ),
  };
}

function isVideoInAnyPlaylist(doc, videoId) {
  return (doc.playlists || []).some((pl) => {
    const videos = Array.isArray(pl.videos) ? pl.videos : [];
    if (videos.some((v) => v.videoId === videoId)) return true;
    const legacyIds = Array.isArray(pl.lectureIds) ? pl.lectureIds : [];
    return legacyIds.some((id) => extractVideoIdFromAny(id) === videoId);
  });
}

function removeVideoFromHistoryArray(doc, videoId) {
  doc.history = (doc.history || []).filter((item) => item.videoId !== videoId);
}

function upsertVideoIntoHistoryArray(doc, videoEntry) {
  const filtered = (doc.history || []).filter(
    (item) => item.videoId !== videoEntry.videoId
  );
  doc.history = [videoEntry, ...filtered].slice(0, 100);
}

async function upsertSavedLectureRecord(userId, lecture) {
  if (!lecture || typeof lecture !== "object" || !lecture.id) return;
  const videoId = extractVideoIdFromAny(lecture.youtubeUrl || lecture.id);
  if (!videoId) return;

  const payload = {
    userId,
    videoId,
    id: String(lecture.id),
    title: String(lecture.title || `YouTube Lecture (${videoId})`).slice(0, 240),
    course: String(lecture.course || "Imported from YouTube").slice(0, 140),
    youtubeUrl: String(
      lecture.youtubeUrl || `https://www.youtube.com/embed/${videoId}`
    ),
    durationLabel: String(lecture.durationLabel || "Live import").slice(0, 40),
    lengthType: ["short", "medium", "long"].includes(lecture.lengthType)
      ? lecture.lengthType
      : "medium",
    progressPercent: Number(lecture.progressPercent) || 0,
    chapters: Array.isArray(lecture.chapters) ? lecture.chapters : [],
    aiSummaryPoints: Array.isArray(lecture.aiSummaryPoints)
      ? lecture.aiSummaryPoints
      : [],
    quizzes: Array.isArray(lecture.quizzes) ? lecture.quizzes : [],
  };

  if (getDbStatus()) {
    try {
      await SavedLecture.findOneAndUpdate(
        { userId, videoId },
        { $set: payload },
        { upsert: true, new: true }
      );
    } catch {
      // Non-fatal: playlist/history snapshot remains authoritative
    }
    return;
  }

  if (!memorySavedLectures.has(userId)) {
    memorySavedLectures.set(userId, new Map());
  }
  memorySavedLectures.get(userId).set(videoId, payload);
}

async function getOrCreateWorkspace(userId) {
  if (getDbStatus()) {
    let doc = await StudyProgress.findOne({ userId });
    if (!doc) {
      doc = await StudyProgress.create(buildDefaultWorkspace(userId));
    } else if (!doc.playlistsInitialized) {
      // One-time migration marker for older docs created before this flag
      doc.playlistsInitialized = true;
      await doc.save();
    }
    return { doc, isMongo: true };
  }

  if (!memoryWorkspace.has(userId)) {
    memoryWorkspace.set(userId, buildDefaultWorkspace(userId));
  }
  return { doc: memoryWorkspace.get(userId), isMongo: false };
}

function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function authorizeUserId(req, res) {
  const paramUserId = String(req.params.userId || "").trim();
  const authUserId = req.user?.id;

  if (!authUserId) {
    res.status(401).json({ message: "Authentication required." });
    return null;
  }

  if (paramUserId && paramUserId !== "me" && paramUserId !== authUserId) {
    res
      .status(403)
      .json({ message: "Forbidden: you can only access your own workspace." });
    return null;
  }

  return authUserId;
}

export async function getWorkspace(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    return res.status(200).json({
      workspace: serializeWorkspace(doc, isMongo),
      storage: isMongo ? "mongodb" : "memory",
    });
  } catch (error) {
    next(error);
  }
}

export async function listSavedLectures(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    if (getDbStatus()) {
      const lectures = await SavedLecture.find({ userId })
        .sort({ updatedAt: -1 })
        .lean();
      return res.status(200).json({ lectures });
    }

    const userMap = memorySavedLectures.get(userId);
    return res.status(200).json({
      lectures: userMap ? Array.from(userMap.values()) : [],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateWorkspaceProfile(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const handle = String(req.body?.handle || "").trim().slice(0, 40);
    const bio = String(req.body?.bio || "").trim().slice(0, 220);
    const quote = String(req.body?.quote || "").trim().slice(0, 160);

    const { doc, isMongo } = await getOrCreateWorkspace(userId);

    if (handle) doc.profile.handle = handle;
    if (req.body?.bio !== undefined) doc.profile.bio = bio;
    if (quote) doc.profile.quote = quote;

    if (isMongo) {
      await doc.save();
    }

    return res.status(200).json({
      message: "Profile updated.",
      profile: doc.profile,
    });
  } catch (error) {
    next(error);
  }
}

export async function saveLectureNote(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const lectureId = String(req.params.lectureId || "").trim();
    const content = String(req.body?.content ?? "").slice(0, 20000);

    if (!lectureId) {
      return res.status(400).json({ message: "lectureId is required." });
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);

    if (isMongo) {
      doc.notesByLecture.set(lectureId, content);
      await doc.save();
    } else {
      doc.notesByLecture[lectureId] = content;
    }

    return res.status(200).json({
      message: "Note saved.",
      lectureId,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleChapterProgress(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const lectureId = String(req.params.lectureId || "").trim();
    const chapterId = String(req.body?.chapterId || "").trim();

    if (!lectureId || !chapterId) {
      return res.status(400).json({
        message: "lectureId and chapterId are required.",
      });
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const today = getTodayIsoDate();

    const currentList = isMongo
      ? doc.completedChapters.get(lectureId) || []
      : doc.completedChapters[lectureId] || [];

    const alreadyDone = currentList.includes(chapterId);
    const updatedList = alreadyDone
      ? currentList.filter((id) => id !== chapterId)
      : [...currentList, chapterId];

    if (isMongo) {
      doc.completedChapters.set(lectureId, updatedList);
      if (!alreadyDone) {
        const prevCount = doc.studyActivity.get(today) || 0;
        doc.studyActivity.set(today, prevCount + 1);
      }
      await doc.save();
    } else {
      doc.completedChapters[lectureId] = updatedList;
      if (!alreadyDone) {
        doc.studyActivity[today] = (doc.studyActivity[today] || 0) + 1;
      }
    }

    const todaySessions = isMongo
      ? doc.studyActivity.get(today) || 0
      : doc.studyActivity[today] || 0;

    return res.status(200).json({
      message: alreadyDone ? "Chapter marked incomplete." : "Chapter completed!",
      lectureId,
      completedChapterIds: updatedList,
      todaySessions,
    });
  } catch (error) {
    next(error);
  }
}

// ---------- History Handlers (un-playlisted watched videos) ----------

export async function upsertHistoryItem(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const videoEntry = normalizeVideoEntry(req.body?.video);
    if (!videoEntry) {
      return res.status(400).json({ message: "Valid video payload is required." });
    }

    if (req.body?.lecture) {
      await upsertSavedLectureRecord(userId, req.body.lecture);
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);

    // Only keep videos in History when they are NOT in any playlist
    if (isVideoInAnyPlaylist(doc, videoEntry.videoId)) {
      removeVideoFromHistoryArray(doc, videoEntry.videoId);
      if (isMongo) {
        doc.markModified("history");
        await doc.save();
      }
      return res.status(200).json({
        message: "Video is already organized in a playlist.",
        skipped: true,
        history: doc.history,
      });
    }

    upsertVideoIntoHistoryArray(doc, {
      ...videoEntry,
      addedAt: new Date().toISOString(),
    });

    if (isMongo) {
      doc.markModified("history");
      await doc.save();
    }

    return res.status(200).json({
      message: "Saved to history.",
      skipped: false,
      history: doc.history,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteHistoryItem(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const videoId = extractVideoIdFromAny(req.params.videoId);

    if (!videoId) {
      return res.status(400).json({ message: "videoId is required." });
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    removeVideoFromHistoryArray(doc, videoId);

    if (isMongo) {
      doc.markModified("history");
      await doc.save();
    }

    return res.status(200).json({
      message: "Removed from history.",
      videoId,
      history: doc.history,
    });
  } catch (error) {
    next(error);
  }
}

export async function clearHistory(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    doc.history = [];

    if (isMongo) {
      doc.markModified("history");
      await doc.save();
    }

    return res.status(200).json({
      message: "History cleared.",
      history: [],
    });
  } catch (error) {
    next(error);
  }
}

// ---------- Playlist CRUD Handlers ----------

export async function createPlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const title = String(req.body?.title || "").trim().slice(0, 100);
    const subject = String(req.body?.subject || "General").trim().slice(0, 50);
    const description = String(req.body?.description || "").trim().slice(0, 300);
    const videoEntry = normalizeVideoEntry(
      req.body?.video ||
        (req.body?.lectureId
          ? { lectureId: req.body.lectureId, videoId: req.body.lectureId }
          : null)
    );

    if (!title) {
      return res.status(400).json({ message: "Playlist title is required." });
    }

    if (req.body?.lecture) {
      await upsertSavedLectureRecord(userId, req.body.lecture);
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const now = new Date().toISOString();
    const videos = videoEntry ? [{ ...videoEntry, addedAt: now }] : [];

    const newPlaylist = {
      id: `pl-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subject: subject || "General",
      description,
      videos,
      lectureIds: videos.map((v) => v.lectureId),
      lectureCount: videos.length,
      completedCount: 0,
      updatedAt: now,
    };

    doc.playlistsInitialized = true;
    doc.playlists.unshift(newPlaylist);

    if (videoEntry) {
      removeVideoFromHistoryArray(doc, videoEntry.videoId);
    }

    if (isMongo) {
      doc.markModified("playlists");
      doc.markModified("history");
      await doc.save();
    }

    const playbackMap = toPlainObject(doc.playbackProgress);
    return res.status(201).json({
      message: "Playlist created.",
      playlist: serializePlaylist(newPlaylist, playbackMap),
      history: doc.history,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const playlistId = String(req.params.playlistId || "").trim();

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const target = (doc.playlists || []).find((pl) => pl.id === playlistId);
    if (!target) {
      return res.status(404).json({ message: "Playlist not found." });
    }

    if (req.body?.title !== undefined) {
      const nextTitle = String(req.body.title).trim().slice(0, 100);
      if (!nextTitle) {
        return res.status(400).json({ message: "Playlist title cannot be empty." });
      }
      target.title = nextTitle;
    }
    if (req.body?.subject !== undefined) {
      target.subject = String(req.body.subject).trim().slice(0, 50) || "General";
    }
    if (req.body?.description !== undefined) {
      target.description = String(req.body.description).trim().slice(0, 300);
    }
    target.updatedAt = new Date().toISOString();

    if (isMongo) {
      doc.markModified("playlists");
      await doc.save();
    }

    const playbackMap = toPlainObject(doc.playbackProgress);
    return res.status(200).json({
      message: "Playlist updated.",
      playlist: serializePlaylist(target, playbackMap),
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const playlistId = String(req.params.playlistId || "").trim();

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const existing = (doc.playlists || []).find((pl) => pl.id === playlistId);
    if (!existing) {
      return res.status(404).json({ message: "Playlist not found." });
    }

    doc.playlistsInitialized = true;
    doc.playlists = (doc.playlists || []).filter((pl) => pl.id !== playlistId);

    if (isMongo) {
      doc.markModified("playlists");
      await doc.save();
    }

    const playbackMap = toPlainObject(doc.playbackProgress);
    return res.status(200).json({
      message: "Playlist deleted.",
      deletedId: playlistId,
      playlists: doc.playlists.map((pl) => serializePlaylist(pl, playbackMap)),
    });
  } catch (error) {
    next(error);
  }
}

export async function addVideoToPlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const playlistId = String(req.params.playlistId || "").trim();

    const videoEntry = normalizeVideoEntry(req.body?.video);
    if (!videoEntry) {
      return res.status(400).json({ message: "Valid video payload is required." });
    }

    if (req.body?.lecture) {
      await upsertSavedLectureRecord(userId, req.body.lecture);
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const target = (doc.playlists || []).find((pl) => pl.id === playlistId);
    if (!target) {
      return res.status(404).json({ message: "Playlist not found." });
    }

    const playbackMap = toPlainObject(doc.playbackProgress);
    const normalizedExisting = serializePlaylist(target, playbackMap).videos;
    const deduped = [
      { ...videoEntry, addedAt: new Date().toISOString() },
      ...normalizedExisting.filter((v) => v.videoId !== videoEntry.videoId),
    ];

    target.videos = deduped;
    target.lectureIds = deduped.map((v) => v.lectureId);
    target.lectureCount = deduped.length;
    target.completedCount = deduped.filter(
      (v) => playbackMap?.[v.videoId]?.completed
    ).length;
    target.updatedAt = new Date().toISOString();

    // Remove from un-playlisted History once user manually organizes it
    removeVideoFromHistoryArray(doc, videoEntry.videoId);

    if (isMongo) {
      doc.markModified("playlists");
      doc.markModified("history");
      await doc.save();
    }

    return res.status(200).json({
      message: "Video added to playlist.",
      playlist: serializePlaylist(target, playbackMap),
      history: doc.history,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeVideoFromPlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const playlistId = String(req.params.playlistId || "").trim();
    const videoId = extractVideoIdFromAny(req.params.videoId);

    if (!videoId) {
      return res.status(400).json({ message: "videoId is required." });
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const target = (doc.playlists || []).find((pl) => pl.id === playlistId);
    if (!target) {
      return res.status(404).json({ message: "Playlist not found." });
    }

    const playbackMap = toPlainObject(doc.playbackProgress);
    const normalizedExisting = serializePlaylist(target, playbackMap).videos;
    const removedEntry = normalizedExisting.find((v) => v.videoId === videoId);
    const remaining = normalizedExisting.filter((v) => v.videoId !== videoId);

    target.videos = remaining;
    target.lectureIds = remaining.map((v) => v.lectureId);
    target.lectureCount = remaining.length;
    target.completedCount = remaining.filter(
      (v) => playbackMap?.[v.videoId]?.completed
    ).length;
    target.updatedAt = new Date().toISOString();

    // Keep video safe in History if it no longer belongs to any playlist
    const returnToHistory = req.query?.returnToHistory !== "false";
    if (returnToHistory && removedEntry && !isVideoInAnyPlaylist(doc, videoId)) {
      upsertVideoIntoHistoryArray(doc, {
        ...removedEntry,
        addedAt: new Date().toISOString(),
      });
    }

    if (isMongo) {
      doc.markModified("playlists");
      doc.markModified("history");
      await doc.save();
    }

    return res.status(200).json({
      message: "Video removed from playlist.",
      playlist: serializePlaylist(target, playbackMap),
      history: doc.history,
    });
  } catch (error) {
    next(error);
  }
}

// ---------- Playback Resume Progress Handler ----------

export async function savePlaybackProgress(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const videoId = extractVideoIdFromAny(req.params.videoId);
    if (!videoId) {
      return res.status(400).json({ message: "videoId is required." });
    }

    const currentTimeSec = Math.max(0, Math.floor(Number(req.body?.currentTimeSec) || 0));
    const durationSec = Math.max(0, Math.floor(Number(req.body?.durationSec) || 0));
    const lectureId = String(req.body?.lectureId || `yt-${videoId}`).trim().slice(0, 120);

    const progressPercent =
      durationSec > 0
        ? Math.min(100, Math.round((currentTimeSec / durationSec) * 100))
        : 0;
    const completed = Boolean(req.body?.completed) || progressPercent >= 90;

    const record = {
      lectureId,
      videoId,
      currentTimeSec,
      durationSec,
      progressPercent: completed ? Math.max(progressPercent, 100) : progressPercent,
      completed,
      lastWatchedAt: new Date().toISOString(),
    };

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    if (isMongo) {
      doc.playbackProgress.set(videoId, record);
      doc.markModified("playbackProgress");
      await doc.save();
    } else {
      if (!doc.playbackProgress) doc.playbackProgress = {};
      doc.playbackProgress[videoId] = record;
    }

    return res.status(200).json({
      message: "Playback progress saved.",
      progress: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationsRead(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    doc.notifications = doc.notifications.map((nt) => ({
      ...(nt.toObject ? nt.toObject() : nt),
      read: true,
    }));

    if (isMongo) {
      await doc.save();
    }

    return res.status(200).json({
      message: "All notifications marked read.",
      notifications: doc.notifications,
    });
  } catch (error) {
    next(error);
  }
}
