import type { NotificationItem, PlaylistItem } from "../types/app";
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
  playlists: PlaylistItem[];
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

export async function patchRemoteProfile(
  userId: string,
  payload: { handle: string; bio: string; quote: string }
) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(userId)}/profile`, {
    method: "PATCH",
    headers: buildAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseJson<{ message: string; profile: RemoteWorkspace["profile"] }>(res);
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

export async function createRemotePlaylist(
  userId: string,
  payload: { title: string; subject: string; lectureId?: string }
) {
  const res = await fetch(
    `${API_BASE}/${encodeURIComponent(userId)}/playlists`,
    {
      method: "POST",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    }
  );
  return parseJson<{ message: string; playlist: PlaylistItem }>(res);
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
