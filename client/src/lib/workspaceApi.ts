import type {
  Lecture,
  NotificationItem,
  PlaybackProgress,
  PlaylistItem,
  VideoEntry,
} from "../types/app";
import { getAuthToken } from "./api";

const API_BASE = "/api/workspace";

export interface RemoteWorkspace {
  userId: string;
  profile: {
    handle: string;
    bio: string;
    quote: string;
  };
  completedChapters: Record<string, string[]>;
  notesByLecture: Record<string, string>;
  studyActivity: Record<string, number>;
  playlistsInitialized?: boolean;
  playlists: PlaylistItem[];
  history: VideoEntry[];
  playbackProgress: Record<string, PlaybackProgress>;
  notifications: NotificationItem[];
}

function buildAuthHeaders(extra?: Record<string, string>): HeadersInit {
  const token = getAuthToken();
  return {
    ...(extra ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : "Workspace request failed.";
    throw new Error(message);
  }
  return data as T;
}

export async function fetchWorkspace(userId: string) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(userId)}`, {
    headers: buildAuthHeaders(),
  });
  return parseJson<{ workspace: RemoteWorkspace; storage: string }>(res);
}

export async function fetchSavedLectures(userId: string) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/lectures`,
    { headers: buildAuthHeaders() }
  );
  return parseJson<{ lectures: Lecture[] }>(res);
}

export async function patchRemoteProfile(
  userId: string,
  payload: { handle: string; bio: string; quote: string }
) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(userId)}/profile`, {
    method: "PATCH",
    headers: buildAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseJson<{ message: string; profile: RemoteWorkspace["profile"] }>(
    res
  );
}

export async function saveRemoteLectureNote(
  userId: string,
  lectureId: string,
  content: string
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/notes/${encodeURIComponent(
      lectureId
    )}`,
    {
      method: "PUT",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ content }),
    }
  );
  return parseJson<{ message: string; lectureId: string; updatedAt: string }>(
    res
  );
}

export async function toggleRemoteChapter(
  userId: string,
  lectureId: string,
  chapterId: string
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/chapters/${encodeURIComponent(
      lectureId
    )}/toggle`,
    {
      method: "PATCH",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ chapterId }),
    }
  );
  return parseJson<{
    message: string;
    lectureId: string;
    completedChapterIds: string[];
    todaySessions: number;
  }>(res);
}

// ---------- History API ----------

export async function upsertRemoteHistory(
  userId: string,
  payload: { video: VideoEntry; lecture?: Lecture }
) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(userId)}/history`, {
    method: "POST",
    headers: buildAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseJson<{
    message: string;
    skipped: boolean;
    history: VideoEntry[];
  }>(res);
}

export async function deleteRemoteHistoryItem(userId: string, videoId: string) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/history/${encodeURIComponent(
      videoId
    )}`,
    {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }
  );
  return parseJson<{
    message: string;
    videoId: string;
    history: VideoEntry[];
  }>(res);
}

export async function clearRemoteHistory(userId: string) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(userId)}/history`, {
    method: "DELETE",
    headers: buildAuthHeaders(),
  });
  return parseJson<{ message: string; history: VideoEntry[] }>(res);
}

// ---------- Playlist CRUD API ----------

export async function createRemotePlaylist(
  userId: string,
  payload: {
    title: string;
    subject: string;
    description?: string;
    video?: VideoEntry;
    lecture?: Lecture;
    lectureId?: string;
  }
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists`,
    {
      method: "POST",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    }
  );
  return parseJson<{
    message: string;
    playlist: PlaylistItem;
    history: VideoEntry[];
  }>(res);
}

export async function updateRemotePlaylist(
  userId: string,
  playlistId: string,
  payload: { title?: string; subject?: string; description?: string }
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists/${encodeURIComponent(
      playlistId
    )}`,
    {
      method: "PATCH",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    }
  );
  return parseJson<{ message: string; playlist: PlaylistItem }>(res);
}

export async function deleteRemotePlaylist(userId: string, playlistId: string) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists/${encodeURIComponent(
      playlistId
    )}`,
    {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }
  );
  return parseJson<{
    message: string;
    deletedId: string;
    playlists: PlaylistItem[];
  }>(res);
}

export async function addRemoteVideoToPlaylist(
  userId: string,
  playlistId: string,
  payload: { video: VideoEntry; lecture?: Lecture }
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists/${encodeURIComponent(
      playlistId
    )}/videos`,
    {
      method: "POST",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    }
  );
  return parseJson<{
    message: string;
    playlist: PlaylistItem;
    history: VideoEntry[];
  }>(res);
}

export async function removeRemoteVideoFromPlaylist(
  userId: string,
  playlistId: string,
  videoId: string,
  returnToHistory = true
) {
  const query = returnToHistory ? "" : "?returnToHistory=false";
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists/${encodeURIComponent(
      playlistId
    )}/videos/${encodeURIComponent(videoId)}${query}`,
    {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }
  );
  return parseJson<{
    message: string;
    playlist: PlaylistItem;
    history: VideoEntry[];
  }>(res);
}

// ---------- Playback Resume API ----------

export async function saveRemotePlaybackProgress(
  userId: string,
  videoId: string,
  payload: {
    lectureId: string;
    currentTimeSec: number;
    durationSec: number;
    completed?: boolean;
  },
  options?: { keepalive?: boolean }
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/progress/${encodeURIComponent(
      videoId
    )}`,
    {
      method: "PUT",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
      keepalive: options?.keepalive,
    }
  );
  return parseJson<{ message: string; progress: PlaybackProgress }>(res);
}

export async function markRemoteNotificationsRead(userId: string) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/notifications/read-all`,
    {
      method: "POST",
      headers: buildAuthHeaders(),
    }
  );
  return parseJson<{ message: string; notifications: NotificationItem[] }>(res);
}
