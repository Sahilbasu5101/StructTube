import { MOCK_PLAYLISTS } from "../data/mockAppData";
import type {
  Lecture,
  PlaybackProgress,
  PlaylistItem,
  VideoEntry,
} from "../types/app";
import { extractYoutubeVideoId } from "./youtube";

const PLAYLISTS_STORAGE_KEY = "structtube_playlists_v2";
const PLAYLISTS_SEEDED_KEY = "structtube_playlists_seeded_v2";
const HISTORY_STORAGE_KEY = "structtube_history_v1";
const PLAYBACK_STORAGE_KEY = "structtube_playback_v1";

export function buildYoutubeThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function getVideoIdFromLecture(lecture: Pick<Lecture, "id" | "youtubeUrl">): string {
  if (lecture.id.startsWith("yt-")) {
    const bare = lecture.id.slice(3);
    if (/^[A-Za-z0-9_-]{11}$/.test(bare)) return bare;
  }
  const fromUrl = extractYoutubeVideoId(lecture.youtubeUrl);
  if (fromUrl) return fromUrl;
  return lecture.id.replace(/^yt-/, "");
}

export function buildVideoEntry(lecture: Lecture): VideoEntry {
  const videoId = getVideoIdFromLecture(lecture);
  return {
    lectureId: lecture.id,
    videoId,
    title: lecture.title,
    course: lecture.course,
    thumbnailUrl: buildYoutubeThumbnail(videoId),
    durationLabel: lecture.durationLabel,
    addedAt: new Date().toISOString(),
  };
}

export function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

export function isVideoInAnyPlaylist(
  playlists: PlaylistItem[],
  videoId: string
): boolean {
  return playlists.some((pl) =>
    (pl.videos ?? []).some((v) => v.videoId === videoId)
  );
}

export function withDerivedPlaylistCounts(
  playlists: PlaylistItem[],
  playbackMap: Record<string, PlaybackProgress>
): PlaylistItem[] {
  return playlists.map((pl) => {
    const videos = Array.isArray(pl.videos) ? pl.videos : [];
    const completedCount = videos.filter(
      (v) => playbackMap[v.videoId]?.completed
    ).length;
    return {
      ...pl,
      videos,
      lectureIds: videos.map((v) => v.lectureId),
      lectureCount: videos.length,
      completedCount,
    };
  });
}

// ---------- LocalStorage Persistence (Offline Fallback) ----------

export function loadLocalPlaylists(): PlaylistItem[] {
  try {
    const seeded = localStorage.getItem(PLAYLISTS_SEEDED_KEY) === "true";
    const raw = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((pl) => ({
          ...pl,
          videos: Array.isArray(pl.videos) ? pl.videos : [],
          lectureCount: Array.isArray(pl.videos) ? pl.videos.length : 0,
          completedCount: pl.completedCount ?? 0,
        })) as PlaylistItem[];
      }
    }
    if (seeded) {
      // User intentionally deleted all starter playlists — never re-seed!
      return [];
    }
    localStorage.setItem(PLAYLISTS_SEEDED_KEY, "true");
    localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(MOCK_PLAYLISTS));
    return MOCK_PLAYLISTS;
  } catch {
    return MOCK_PLAYLISTS;
  }
}

export function saveLocalPlaylists(playlists: PlaylistItem[]): void {
  try {
    localStorage.setItem(PLAYLISTS_SEEDED_KEY, "true");
    localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLocalHistory(): VideoEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VideoEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalHistory(history: VideoEntry[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 100)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLocalPlaybackMap(): Record<string, PlaybackProgress> {
  try {
    const raw = localStorage.getItem(PLAYBACK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, PlaybackProgress>)
      : {};
  } catch {
    return {};
  }
}

export function saveLocalPlaybackMap(
  playbackMap: Record<string, PlaybackProgress>
): void {
  try {
    localStorage.setItem(PLAYBACK_STORAGE_KEY, JSON.stringify(playbackMap));
  } catch {
    // Ignore storage quota issues
  }
}

export function buildClassroomHref(videoId: string, playlistId?: string): string {
  const params = new URLSearchParams();
  params.set("v", videoId);
  if (playlistId) params.set("pl", playlistId);
  return `/app/classroom?${params.toString()}`;
}
