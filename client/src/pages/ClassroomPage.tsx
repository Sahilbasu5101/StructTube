import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookmarkPlus,
  Check,
  Columns2,
  FileText,
  HelpCircle,
  Loader2,
  MessageSquareText,
  Rows2,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { ClassroomSidebar } from "../components/app/ClassroomSidebar";
import { ClassroomTools } from "../components/app/ClassroomTools";
import { AddToPlaylistModal } from "../components/app/AddToPlaylistModal";
import { YouTubeResumePlayer } from "../components/app/YouTubeResumePlayer";
import { INITIAL_LECTURE_CHAT, MOCK_LECTURES } from "../data/mockAppData";
import {
  buildVideoEntry,
  getVideoIdFromLecture,
  isVideoInAnyPlaylist,
  loadLocalHistory,
  loadLocalPlaybackMap,
  loadLocalPlaylists,
  saveLocalHistory,
  saveLocalPlaybackMap,
  saveLocalPlaylists,
  withDerivedPlaylistCounts,
} from "../lib/libraryStore";
import {
  addRemoteVideoToPlaylist,
  createRemotePlaylist,
  fetchSavedLectures,
  fetchWorkspace,
  removeRemoteVideoFromPlaylist,
  saveRemoteLectureNote,
  saveRemotePlaybackProgress,
  toggleRemoteChapter,
  upsertRemoteHistory,
} from "../lib/workspaceApi";
import {
  buildLectureFromVideoId,
  extractYoutubeVideoId,
  loadCustomLectures,
  resolveYoutubeLecture,
} from "../lib/youtube";
import { cn } from "../lib/utils";
import type {
  ChapterItem,
  ChatMessage,
  ClassroomTab,
  Lecture,
  PlaybackProgress,
  PlaylistItem,
  VideoEntry,
} from "../types/app";

const TOOL_TABS: {
  id: ClassroomTab;
  label: string;
  icon: typeof FileText;
}[] = [
  { id: "notepad", label: "Notepad", icon: FileText },
  { id: "ai-notes", label: "AI Notes", icon: Sparkles },
  { id: "quizzes", label: "Quizzes", icon: HelpCircle },
  { id: "ask-lecture", label: "Ask Lecture", icon: MessageSquareText },
];

interface ClassroomPageProps {
  userId?: string;
}

export function ClassroomPage({ userId }: ClassroomPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedVideoId = extractYoutubeVideoId(searchParams.get("v") ?? "");
  const requestedPlaylistId = searchParams.get("pl")?.trim() || null;
  const requestedStartParam = Number(searchParams.get("t"));
  const explicitStartSec =
    Number.isFinite(requestedStartParam) && requestedStartParam >= 0
      ? Math.floor(requestedStartParam)
      : null;

  const [customLectures, setCustomLectures] = useState<Lecture[]>(() =>
    loadCustomLectures()
  );
  const [resolvingVideo, setResolvingVideo] = useState(false);

  const [playlists, setPlaylists] = useState<PlaylistItem[]>(() =>
    loadLocalPlaylists()
  );
  const [history, setHistory] = useState<VideoEntry[]>(() =>
    loadLocalHistory()
  );
  const [playbackMap, setPlaybackMap] = useState<
    Record<string, PlaybackProgress>
  >(() => loadLocalPlaybackMap());
  const [workspaceHydrated, setWorkspaceHydrated] = useState(!userId);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Merge custom + mock lectures (deduped by id)
  const allLectures = useMemo(() => {
    const merged = [...customLectures, ...MOCK_LECTURES];
    const seen = new Set<string>();
    return merged.filter((lec) => {
      if (seen.has(lec.id)) return false;
      seen.add(lec.id);
      return true;
    });
  }, [customLectures]);

  const findLectureByVideoId = useCallback(
    (vid: string) =>
      allLectures.find((lec) => getVideoIdFromLecture(lec) === vid) ??
      allLectures.find((lec) => lec.id === `yt-${vid}`),
    [allLectures]
  );

  const initialLecture = useMemo(() => {
    if (requestedVideoId) {
      const match =
        allLectures.find(
          (lec) => getVideoIdFromLecture(lec) === requestedVideoId
        ) ?? null;
      if (match) return match;
    }
    return allLectures[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeLectureId, setActiveLectureId] = useState(initialLecture.id);
  const [chaptersByLecture, setChaptersByLecture] = useState<
    Record<string, ChapterItem[]>
  >(() =>
    Object.fromEntries(allLectures.map((lec) => [lec.id, lec.chapters]))
  );
  const [activeChapterId, setActiveChapterId] = useState(
    initialLecture.chapters[0].id
  );
  const [activeTab, setActiveTab] = useState<ClassroomTab>("notepad");
  const [toolsExpanded, setToolsExpanded] = useState(false);
  const [splitLayout, setSplitLayout] = useState(false);
  const [chatByLecture, setChatByLecture] = useState<
    Record<string, ChatMessage[]>
  >(() =>
    Object.fromEntries(
      MOCK_LECTURES.map((lec) => [lec.id, INITIAL_LECTURE_CHAT])
    )
  );
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  // Track which video ID was last switched to so chapter selection doesn't reset unexpectedly
  const lastSwitchedVideoIdRef = useRef<string | null>(
    getVideoIdFromLecture(initialLecture)
  );

  // Hydrate workspace (playlists, history, playback progress, saved lectures, chapters)
  useEffect(() => {
    if (!userId) {
      setWorkspaceHydrated(true);
      return;
    }
    let active = true;
    Promise.all([
      fetchWorkspace(userId),
      fetchSavedLectures(userId).catch(() => ({ lectures: [] as Lecture[] })),
    ])
      .then(([{ workspace }, savedRes]) => {
        if (!active) return;

        const nextPlayback = workspace.playbackProgress ?? {};
        setPlaybackMap(nextPlayback);
        saveLocalPlaybackMap(nextPlayback);

        const nextPlaylists = withDerivedPlaylistCounts(
          workspace.playlists ?? [],
          nextPlayback
        );
        setPlaylists(nextPlaylists);
        saveLocalPlaylists(nextPlaylists);

        const nextHistory = workspace.history ?? [];
        setHistory(nextHistory);
        saveLocalHistory(nextHistory);

        if (savedRes.lectures?.length > 0) {
          setCustomLectures((prev) => {
            const byId = new Map<string, Lecture>();
            [...savedRes.lectures, ...prev].forEach((lec) => {
              if (lec?.id && !byId.has(lec.id)) byId.set(lec.id, lec);
            });
            return Array.from(byId.values());
          });
        }

        setChaptersByLecture((prev) => {
          const next = { ...prev };
          Object.entries(workspace.completedChapters).forEach(
            ([lecId, doneIds]) => {
              const base = next[lecId];
              if (!base) return;
              next[lecId] = base.map((ch) => ({
                ...ch,
                completed: doneIds.includes(ch.id),
              }));
            }
          );
          return next;
        });
      })
      .catch(() => {
        // Keep localStorage defaults when server isn't reachable
      })
      .finally(() => {
        if (active) setWorkspaceHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  // Automatically load/resolve video whenever ?v=<videoId> changes in URL
  useEffect(() => {
    if (!requestedVideoId) return;
    if (lastSwitchedVideoIdRef.current === requestedVideoId) {
      const existingSame = findLectureByVideoId(requestedVideoId);
      if (existingSame && activeLectureId !== existingSame.id) {
        setActiveLectureId(existingSame.id);
      }
      return;
    }

    const existing = findLectureByVideoId(requestedVideoId);
    if (existing) {
      lastSwitchedVideoIdRef.current = requestedVideoId;
      setActiveLectureId(existing.id);
      setActiveChapterId(existing.chapters[0].id);
      setChaptersByLecture((prev) =>
        prev[existing.id] ? prev : { ...prev, [existing.id]: existing.chapters }
      );
      setChatByLecture((prev) =>
        prev[existing.id]
          ? prev
          : {
              ...prev,
              [existing.id]: [
                {
                  id: `welcome-${existing.id}`,
                  role: "assistant",
                  content: `Loaded "${existing.title}"! Ask anything about this video or take timestamped notes in Notepad.`,
                },
              ],
            }
      );
      return;
    }

    let cancelled = false;
    setResolvingVideo(true);
    resolveYoutubeLecture(requestedVideoId)
      .then(({ lecture }) => {
        if (cancelled) return;
        lastSwitchedVideoIdRef.current = requestedVideoId;
        setCustomLectures((prev) => [
          lecture,
          ...prev.filter((item) => item.id !== lecture.id),
        ]);
        setChaptersByLecture((prev) => ({
          ...prev,
          [lecture.id]: lecture.chapters,
        }));
        setChatByLecture((prev) => ({
          ...prev,
          [lecture.id]: [
            {
              id: `welcome-${lecture.id}`,
              role: "assistant",
              content: `Loaded "${lecture.title}"! Ask anything about this video or take timestamped notes in Notepad.`,
            },
          ],
        }));
        setActiveLectureId(lecture.id);
        setActiveChapterId(lecture.chapters[0].id);
      })
      .finally(() => {
        if (!cancelled) setResolvingVideo(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestedVideoId, findLectureByVideoId, activeLectureId]);

  const activeLecture = useMemo(
    () =>
      allLectures.find((lec) => lec.id === activeLectureId) ?? allLectures[0],
    [activeLectureId, allLectures]
  );

  const activeVideoId = useMemo(
    () => getVideoIdFromLecture(activeLecture),
    [activeLecture]
  );

  // Auto-save un-playlisted video to History (only AFTER initial hydration so we never duplicate a playlist video)
  const lastRecordedHistoryRef = useRef<string | null>(null);
  useEffect(() => {
    if (!workspaceHydrated || resolvingVideo) return;
    if (lastRecordedHistoryRef.current === activeVideoId) return;

    // Wait if URL asks for a different video that hasn't finished resolving yet
    if (requestedVideoId && requestedVideoId !== activeVideoId) return;

    lastRecordedHistoryRef.current = activeVideoId;

    if (isVideoInAnyPlaylist(playlists, activeVideoId)) {
      return;
    }

    const entry = buildVideoEntry(activeLecture);
    setHistory((prev) => {
      const next = [entry, ...prev.filter((v) => v.videoId !== entry.videoId)].slice(
        0,
        100
      );
      saveLocalHistory(next);
      return next;
    });

    if (userId) {
      upsertRemoteHistory(userId, {
        video: entry,
        lecture: activeLecture,
      })
        .then(({ history: remoteHistory }) => {
          if (Array.isArray(remoteHistory)) {
            setHistory(remoteHistory);
            saveLocalHistory(remoteHistory);
          }
        })
        .catch(() => {
          // Local history remains safely stored offline
        });
    }
  }, [
    workspaceHydrated,
    resolvingVideo,
    requestedVideoId,
    activeVideoId,
    activeLecture,
    playlists,
    userId,
  ]);

  // Compute initial start timestamp for YouTubeResumePlayer
  const resumeStartSec = useMemo(() => {
    if (explicitStartSec !== null) return explicitStartSec;
    const saved = playbackMap[activeVideoId];
    if (!saved) return 0;
    // If user watched right up to the final 5 seconds, start fresh from 0
    if (saved.durationSec > 0 && saved.currentTimeSec >= saved.durationSec - 5) {
      return 0;
    }
    return saved.currentTimeSec;
    // Intentional: recompute only when switching video or explicit ?t= param
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideoId, explicitStartSec, workspaceHydrated]);

  const activeChapters =
    chaptersByLecture[activeLecture.id] ?? activeLecture.chapters;

  const activeChapter =
    activeChapters.find((ch) => ch.id === activeChapterId) ?? activeChapters[0];

  const completedCount = activeChapters.filter((ch) => ch.completed).length;
  const progressPercent = Math.round(
    (completedCount / Math.max(activeChapters.length, 1)) * 100
  );

  // Single source of truth derived straight from real playlists[].videos
  const selectedPlaylistIds = useMemo(
    () =>
      playlists
        .filter((pl) => pl.videos?.some((v) => v.videoId === activeVideoId))
        .map((pl) => pl.id),
    [playlists, activeVideoId]
  );

  // Active playlist queue for Sidebar "Up next" when ?pl=<playlistId> is present
  const activePlaylist = useMemo(
    () =>
      requestedPlaylistId
        ? playlists.find((pl) => pl.id === requestedPlaylistId) ?? null
        : null,
    [requestedPlaylistId, playlists]
  );

  const sidebarLectures = useMemo(() => {
    const baseList = activePlaylist
      ? activePlaylist.videos.map((entry) => {
          const match = findLectureByVideoId(entry.videoId);
          if (match) return match;
          return buildLectureFromVideoId(entry.videoId, {
            title: entry.title,
            author: entry.course,
          });
        })
      : allLectures;

    return baseList.map((lec) => {
      const vid = getVideoIdFromLecture(lec);
      const savedProgress = playbackMap[vid];
      return {
        ...lec,
        progressPercent: savedProgress
          ? savedProgress.progressPercent
          : lec.progressPercent,
      };
    });
  }, [activePlaylist, allLectures, findLectureByVideoId, playbackMap]);

  const handleSelectLecture = (lectureId: string) => {
    const nextLecture =
      sidebarLectures.find((lec) => lec.id === lectureId) ??
      allLectures.find((lec) => lec.id === lectureId);
    if (!nextLecture) return;

    const vid = getVideoIdFromLecture(nextLecture);
    lastSwitchedVideoIdRef.current = vid;
    setActiveLectureId(nextLecture.id);
    setActiveChapterId(nextLecture.chapters[0].id);
    setChaptersByLecture((prev) =>
      prev[nextLecture.id]
        ? prev
        : { ...prev, [nextLecture.id]: nextLecture.chapters }
    );

    const nextParams: Record<string, string> = { v: vid };
    if (requestedPlaylistId) nextParams.pl = requestedPlaylistId;
    setSearchParams(nextParams, { replace: true });
  };

  const handleToggleChapterComplete = (chapterId: string) => {
    setChaptersByLecture((prev) => ({
      ...prev,
      [activeLecture.id]: (prev[activeLecture.id] ?? activeLecture.chapters).map(
        (ch) => (ch.id === chapterId ? { ...ch, completed: !ch.completed } : ch)
      ),
    }));
    if (userId) {
      toggleRemoteChapter(userId, activeLecture.id, chapterId).catch(() => {
        // Optimistic update stays intact offline
      });
    }
  };

  const handleSendChatMessage = (content: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      content: `Based on "${activeChapter.title}", key idea: ${
        activeLecture.aiSummaryPoints[
          completedCount % activeLecture.aiSummaryPoints.length
        ]
      }`,
      timestampRef: activeChapter.startTime,
    };

    setChatByLecture((prev) => ({
      ...prev,
      [activeLecture.id]: [...(prev[activeLecture.id] ?? []), userMsg, replyMsg],
    }));
  };

  const handleTogglePlaylist = (playlistId: string) => {
    const targetPlaylist = playlists.find((pl) => pl.id === playlistId);
    if (!targetPlaylist) return;

    const entry = buildVideoEntry(activeLecture);
    const alreadyInPlaylist = selectedPlaylistIds.includes(playlistId);

    if (alreadyInPlaylist) {
      const nextPlaylists = withDerivedPlaylistCounts(
        playlists.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                videos: pl.videos.filter((v) => v.videoId !== entry.videoId),
                updatedAt: new Date().toISOString(),
              }
            : pl
        ),
        playbackMap
      );
      setPlaylists(nextPlaylists);
      saveLocalPlaylists(nextPlaylists);

      // If no longer in any playlist, keep safe in History
      if (!isVideoInAnyPlaylist(nextPlaylists, entry.videoId)) {
        setHistory((prev) => {
          const nextHistory = [
            entry,
            ...prev.filter((v) => v.videoId !== entry.videoId),
          ].slice(0, 100);
          saveLocalHistory(nextHistory);
          return nextHistory;
        });
      }

      showToast(`Removed from "${targetPlaylist.title}"`);

      if (userId) {
        removeRemoteVideoFromPlaylist(userId, playlistId, entry.videoId)
          .then(({ playlist: updated, history: remoteHistory }) => {
            setPlaylists((prev) => {
              const merged = withDerivedPlaylistCounts(
                prev.map((pl) => (pl.id === updated.id ? updated : pl)),
                playbackMap
              );
              saveLocalPlaylists(merged);
              return merged;
            });
            if (Array.isArray(remoteHistory)) {
              setHistory(remoteHistory);
              saveLocalHistory(remoteHistory);
            }
          })
          .catch((err) => {
            showToast(
              err instanceof Error
                ? `Saved locally (${err.message})`
                : "Saved locally — server sync failed"
            );
          });
      }
      return;
    }

    // Add real video instance to playlist & remove from un-playlisted History
    const nextPlaylists = withDerivedPlaylistCounts(
      playlists.map((pl) =>
        pl.id === playlistId
          ? {
              ...pl,
              videos: [
                entry,
                ...pl.videos.filter((v) => v.videoId !== entry.videoId),
              ],
              updatedAt: new Date().toISOString(),
            }
          : pl
      ),
      playbackMap
    );
    setPlaylists(nextPlaylists);
    saveLocalPlaylists(nextPlaylists);

    setHistory((prev) => {
      const nextHistory = prev.filter((v) => v.videoId !== entry.videoId);
      saveLocalHistory(nextHistory);
      return nextHistory;
    });

    showToast(`Added to "${targetPlaylist.title}"`);

    if (userId) {
      addRemoteVideoToPlaylist(userId, playlistId, {
        video: entry,
        lecture: activeLecture,
      })
        .then(({ playlist: updated, history: remoteHistory }) => {
          setPlaylists((prev) => {
            const merged = withDerivedPlaylistCounts(
              prev.map((pl) => (pl.id === updated.id ? updated : pl)),
              playbackMap
            );
            saveLocalPlaylists(merged);
            return merged;
          });
          if (Array.isArray(remoteHistory)) {
            setHistory(remoteHistory);
            saveLocalHistory(remoteHistory);
          }
        })
        .catch((err) => {
          showToast(
            err instanceof Error
              ? `Saved locally (${err.message})`
              : "Saved locally — server sync failed"
          );
        });
    }
  };

  const handleCreatePlaylist = (title: string, subject: string) => {
    const entry = buildVideoEntry(activeLecture);
    const tempId = `pl-${Date.now()}`;
    const optimistic: PlaylistItem = {
      id: tempId,
      title,
      subject,
      description: "",
      videos: [entry],
      lectureIds: [entry.lectureId],
      lectureCount: 1,
      completedCount: playbackMap[entry.videoId]?.completed ? 1 : 0,
      updatedAt: new Date().toISOString(),
    };

    setPlaylists((prev) => {
      const next = [optimistic, ...prev];
      saveLocalPlaylists(next);
      return next;
    });

    setHistory((prev) => {
      const next = prev.filter((v) => v.videoId !== entry.videoId);
      saveLocalHistory(next);
      return next;
    });

    showToast(`Created "${title}" & saved video`);

    if (userId) {
      createRemotePlaylist(userId, {
        title,
        subject,
        video: entry,
        lecture: activeLecture,
      })
        .then(({ playlist: saved, history: remoteHistory }) => {
          // Replace temp playlist with server-returned real ID
          setPlaylists((prev) => {
            const next = withDerivedPlaylistCounts(
              prev.map((pl) => (pl.id === tempId ? saved : pl)),
              playbackMap
            );
            saveLocalPlaylists(next);
            return next;
          });
          if (Array.isArray(remoteHistory)) {
            setHistory(remoteHistory);
            saveLocalHistory(remoteHistory);
          }
        })
        .catch(() => {
          // Keep local playlist offline
        });
    }
  };

  const handleSavePlaybackProgress = useCallback(
    (payload: {
      currentTimeSec: number;
      durationSec: number;
      completed?: boolean;
      keepalive?: boolean;
    }) => {
      const current = Math.max(0, Math.floor(payload.currentTimeSec));
      const duration = Math.max(0, Math.floor(payload.durationSec));
      const pct =
        duration > 0 ? Math.min(100, Math.round((current / duration) * 100)) : 0;
      const completed = Boolean(payload.completed) || pct >= 90;

      const record: PlaybackProgress = {
        lectureId: activeLecture.id,
        videoId: activeVideoId,
        currentTimeSec: current,
        durationSec: duration,
        progressPercent: completed ? Math.max(pct, 100) : pct,
        completed,
        lastWatchedAt: new Date().toISOString(),
      };

      setPlaybackMap((prev) => {
        const next = { ...prev, [activeVideoId]: record };
        saveLocalPlaybackMap(next);
        setPlaylists((cur) => {
          const synced = withDerivedPlaylistCounts(cur, next);
          saveLocalPlaylists(synced);
          return synced;
        });
        return next;
      });

      if (userId) {
        saveRemotePlaybackProgress(
          userId,
          activeVideoId,
          {
            lectureId: activeLecture.id,
            currentTimeSec: current,
            durationSec: duration,
            completed,
          },
          { keepalive: payload.keepalive }
        ).catch(() => {
          // Saved safely in localStorage offline
        });
      }
    },
    [activeLecture.id, activeVideoId, userId]
  );

  const handlePersistNote = (content: string) => {
    if (!userId) return;
    saveRemoteLectureNote(userId, activeLecture.id, content).catch(() => {
      // Notes remain safely persisted in localStorage offline
    });
  };

  // Unused history linter guard: history is kept synced locally & remotely for Profile tab
  void history;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row: Lecture Title + Playlist Action + Layout Switch */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-semibold text-sky-deep">
              {activeLecture.course}
            </span>
            <span className="rounded-full bg-lavender-deep px-2.5 py-0.5 text-[11px] font-semibold text-foreground capitalize">
              {activeLecture.lengthType} · {activeLecture.durationLabel}
            </span>
          </div>
          <h1 className="mt-1.5 flex items-center gap-2 font-display text-xl font-semibold text-foreground sm:text-2xl">
            <span>{activeLecture.title}</span>
            {resolvingVideo && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-deep" />
            )}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSplitLayout((prev) => !prev)}
            className="hidden xl:inline-flex"
          >
            {splitLayout ? (
              <>
                <Rows2 className="h-4 w-4" />
                <span>Stacked view</span>
              </>
            ) : (
              <>
                <Columns2 className="h-4 w-4" />
                <span>Dock tools right</span>
              </>
            )}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setPlaylistModalOpen(true)}
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>
              {selectedPlaylistIds.length > 0
                ? `Saved (${selectedPlaylistIds.length})`
                : "Add to playlist"}
            </span>
          </Button>
        </div>
      </div>

      {/* Main Grid: Video + Sidebar (or Video+Tools Split) */}
      <div
        className={cn(
          "grid grid-cols-1 gap-5",
          splitLayout
            ? "xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
            : "lg:grid-cols-[minmax(0,1.75fr)_minmax(290px,0.85fr)]"
        )}
      >
        {/* Video Player Column */}
        <div className="flex min-w-0 flex-col gap-4">
          <YouTubeResumePlayer
            key={`${activeVideoId}-${explicitStartSec ?? "auto"}`}
            videoId={activeVideoId}
            title={activeLecture.title}
            initialStartSec={resumeStartSec}
            onSaveProgress={handleSavePlaybackProgress}
          />

          {/* Segmented Chapter Mastery Progress Bar */}
          <div className="surface-card flex flex-col gap-2.5 px-5 py-3.5">
            <div className="flex items-center gap-1.5">
              {activeChapters.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveChapterId(chapter.id)}
                  title={`${chapter.startTime} · ${chapter.title}`}
                  className={cn(
                    "h-2.5 flex-1 cursor-pointer rounded-full transition-colors",
                    chapter.completed
                      ? "bg-mint-deep"
                      : chapter.id === activeChapter.id
                      ? "bg-primary"
                      : "bg-lavender-deep hover:bg-primary/50"
                  )}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                Duration: {activeLecture.durationLabel} · Active:{" "}
                <span className="font-semibold text-foreground">
                  {activeChapter.title}
                </span>
              </span>
              <span className="inline-flex items-center rounded-full bg-mint px-2.5 py-0.5 font-semibold text-mint-deep">
                {progressPercent}% completed
              </span>
            </div>
          </div>

          {splitLayout && (
            <ClassroomSidebar
              lectures={sidebarLectures}
              activeLecture={activeLecture}
              chapters={activeChapters}
              activeChapterId={activeChapter.id}
              activePlaylistTitle={activePlaylist?.title}
              onSelectChapter={setActiveChapterId}
              onToggleChapterComplete={handleToggleChapterComplete}
              onSelectLecture={handleSelectLecture}
            />
          )}
        </div>

        {/* Right Column: Sidebar (default) OR Docked Tools (splitLayout) */}
        {!splitLayout ? (
          <ClassroomSidebar
            lectures={sidebarLectures}
            activeLecture={activeLecture}
            chapters={activeChapters}
            activeChapterId={activeChapter.id}
            activePlaylistTitle={activePlaylist?.title}
            onSelectChapter={setActiveChapterId}
            onToggleChapterComplete={handleToggleChapterComplete}
            onSelectLecture={handleSelectLecture}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div
              role="tablist"
              aria-label="Classroom tools"
              className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-card"
            >
              {TOOL_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "relative inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="classroomToolPillSplit"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 30 }
                        }
                        className="absolute inset-0 rounded-xl bg-lavender-deep"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                    <span className="relative z-10 whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <ClassroomTools
              activeTab={activeTab}
              lecture={activeLecture}
              activeChapter={activeChapter}
              chatMessages={chatByLecture[activeLecture.id] ?? []}
              onSendChatMessage={handleSendChatMessage}
              onNotePersist={handlePersistNote}
              expanded={toolsExpanded}
              onToggleExpand={() => setToolsExpanded((prev) => !prev)}
            />
          </div>
        )}
      </div>

      {/* Bottom Tool Tabs + Customizable Workspace (Default Stacked Mode) */}
      {!splitLayout && (
        <div className="flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Classroom tools"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-card"
          >
            {TOOL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="classroomToolPill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 30 }
                      }
                      className="absolute inset-0 rounded-xl bg-lavender-deep"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <ClassroomTools
            activeTab={activeTab}
            lecture={activeLecture}
            activeChapter={activeChapter}
            chatMessages={chatByLecture[activeLecture.id] ?? []}
            onSendChatMessage={handleSendChatMessage}
            onNotePersist={handlePersistNote}
            expanded={toolsExpanded}
            onToggleExpand={() => setToolsExpanded((prev) => !prev)}
          />
        </div>
      )}

      {/* Save to Playlist Modal */}
      <AddToPlaylistModal
        open={playlistModalOpen}
        lectureTitle={activeLecture.title}
        playlists={playlists}
        selectedPlaylistIds={selectedPlaylistIds}
        onTogglePlaylist={handleTogglePlaylist}
        onCreatePlaylist={handleCreatePlaylist}
        onClose={() => setPlaylistModalOpen(false)}
      />

      {/* Lightweight Confirmation Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-ink px-4 py-2 text-xs font-semibold text-card shadow-card-hover"
          >
            <Check className="h-3.5 w-3.5 text-mint" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
