import crypto from "crypto";
import { getDbStatus } from "../config/db.js";
import { StudyProgress } from "../models/StudyProgress.js";

const memoryWorkspace = new Map();

function buildDefaultWorkspace(userId) {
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
    playlists: [
      {
        id: "pl-1",
        title: "Deep Learning Fundamentals",
        subject: "AI / ML",
        lectureIds: ["lec-backprop"],
        lectureCount: 12,
        completedCount: 8,
      },
      {
        id: "pl-2",
        title: "DSA Interview Sprint",
        subject: "Algorithms",
        lectureIds: ["lec-dsa-dp"],
        lectureCount: 18,
        completedCount: 11,
      },
      {
        id: "pl-3",
        title: "Operating Systems Revision",
        subject: "Core CS",
        lectureIds: [],
        lectureCount: 10,
        completedCount: 5,
      },
    ],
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

function serializeMongoDoc(doc) {
  return {
    userId: doc.userId,
    profile: doc.profile,
    completedChapters: Object.fromEntries(doc.completedChapters || new Map()),
    notesByLecture: Object.fromEntries(doc.notesByLecture || new Map()),
    studyActivity: Object.fromEntries(doc.studyActivity || new Map()),
    playlists: doc.playlists || [],
    notifications: doc.notifications || [],
  };
}

async function getOrCreateWorkspace(userId) {
  if (getDbStatus()) {
    let doc = await StudyProgress.findOne({ userId });
    if (!doc) {
      doc = await StudyProgress.create(buildDefaultWorkspace(userId));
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

  // Allow "/me" alias or exact ownership match; block cross-user IDOR attempts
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
      workspace: isMongo ? serializeMongoDoc(doc) : doc,
      storage: isMongo ? "mongodb" : "memory",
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
      return res.status(200).json({
        message: "Profile updated.",
        profile: doc.profile,
      });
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

export async function createPlaylist(req, res, next) {
  try {
    const userId = authorizeUserId(req, res);
    if (!userId) return;
    const title = String(req.body?.title || "").trim();
    const subject = String(req.body?.subject || "General").trim();
    const lectureId = req.body?.lectureId
      ? String(req.body.lectureId).trim()
      : null;

    if (!title) {
      return res.status(400).json({ message: "Playlist title is required." });
    }

    const { doc, isMongo } = await getOrCreateWorkspace(userId);
    const newPlaylist = {
      id: `pl-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subject,
      lectureIds: lectureId ? [lectureId] : [],
      lectureCount: lectureId ? 1 : 0,
      completedCount: 0,
    };

    doc.playlists.unshift(newPlaylist);

    if (isMongo) {
      await doc.save();
    }

    return res.status(201).json({
      message: "Playlist created.",
      playlist: newPlaylist,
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
