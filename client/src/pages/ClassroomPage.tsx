import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookmarkPlus,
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
import {
  INITIAL_LECTURE_CHAT,
  MOCK_LECTURES,
  MOCK_PLAYLISTS,
} from "../data/mockAppData";
import {
  createRemotePlaylist,
  fetchWorkspace,
  saveRemoteLectureNote,
  toggleRemoteChapter,
} from "../lib/workspaceApi";
import {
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
  PlaylistItem,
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

  const [customLectures, setCustomLectures] = useState<Lecture[]>(() =>
    loadCustomLectures()
  );
  const [resolvingVideo, setResolvingVideo] = useState(false);

  const allLectures = useMemo(() => {
    const merged = [...customLectures, ...MOCK_LECTURES];
    const seen = new Set<string>();
    return merged.filter((lec) => {
      if (seen.has(lec.id)) return false;
      seen.add(lec.id);
      return true;
    });
  }, [customLectures]);

  const initialLecture = useMemo(() => {
    if (requestedVideoId) {
      const targetId = `yt-${requestedVideoId}`;
      const match = allLectures.find((lec) => lec.id === targetId);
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
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(MOCK_PLAYLISTS);
  const [savedPlaylistMap, setSavedPlaylistMap] = useState<
    Record<string, string[]>
  >({
    [MOCK_LECTURES[0].id]: [MOCK_PLAYLISTS[0].id],
  });
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  // Automatically load/resolve video whenever ?v=<videoId> changes in URL
  useEffect(() => {
    if (!requestedVideoId) return;
    const targetId = `yt-${requestedVideoId}`;
    const existing = allLectures.find((lec) => lec.id === targetId);

    if (existing) {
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
  }, [requestedVideoId, allLectures]);

  // Hydrate completed chapters & playlists from backend when available
  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchWorkspace(userId)
      .then(({ workspace }) => {
        if (!active) return;
        if (workspace.playlists.length > 0) {
          setPlaylists(workspace.playlists);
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
        // Keep local mock defaults when server isn't running
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const activeLecture = useMemo(
    () =>
      allLectures.find((lec) => lec.id === activeLectureId) ?? allLectures[0],
    [activeLectureId, allLectures]
  );

  const activeChapters =
    chaptersByLecture[activeLecture.id] ?? activeLecture.chapters;

  const activeChapter =
    activeChapters.find((ch) => ch.id === activeChapterId) ?? activeChapters[0];

  const completedCount = activeChapters.filter((ch) => ch.completed).length;
  const progressPercent = Math.round(
    (completedCount / Math.max(activeChapters.length, 1)) * 100
  );

  const selectedPlaylistIds = savedPlaylistMap[activeLecture.id] ?? [];

  const handleSelectLecture = (lectureId: string) => {
    const nextLecture = allLectures.find((lec) => lec.id === lectureId);
    if (!nextLecture) return;
    setActiveLectureId(lectureId);
    setActiveChapterId(nextLecture.chapters[0].id);
    if (lectureId.startsWith("yt-")) {
      setSearchParams({ v: lectureId.replace(/^yt-/, "") }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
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
    setSavedPlaylistMap((prev) => {
      const current = prev[activeLecture.id] ?? [];
      const exists = current.includes(playlistId);
      return {
        ...prev,
        [activeLecture.id]: exists
          ? current.filter((id) => id !== playlistId)
          : [...current, playlistId],
      };
    });
  };

  const handleCreatePlaylist = (title: string, subject: string) => {
    const newPlaylist: PlaylistItem = {
      id: `pl-${Date.now()}`,
      title,
      subject,
      lectureCount: 1,
      completedCount: 0,
    };
    setPlaylists((prev) => [newPlaylist, ...prev]);
    setSavedPlaylistMap((prev) => ({
      ...prev,
      [activeLecture.id]: [...(prev[activeLecture.id] ?? []), newPlaylist.id],
    }));
    if (userId) {
      createRemotePlaylist(userId, {
        title,
        subject,
        lectureId: activeLecture.id,
      }).catch(() => {
        // Keep local playlist offline
      });
    }
  };

  const handlePersistNote = (content: string) => {
    if (!userId) return;
    saveRemoteLectureNote(userId, activeLecture.id, content).catch(() => {
      // Notes remain safely persisted in localStorage offline
    });
  };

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
          <div className="overflow-hidden rounded-3xl border border-border bg-ink shadow-card">
            <div className="relative aspect-[16/9] w-full">
              <iframe
                key={activeLecture.id}
                src={activeLecture.youtubeUrl}
                title={activeLecture.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>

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
              lectures={allLectures}
              activeLecture={activeLecture}
              chapters={activeChapters}
              activeChapterId={activeChapter.id}
              onSelectChapter={setActiveChapterId}
              onToggleChapterComplete={handleToggleChapterComplete}
              onSelectLecture={handleSelectLecture}
            />
          )}
        </div>

        {/* Right Column: Sidebar (default) OR Docked Tools (splitLayout) */}
        {!splitLayout ? (
          <ClassroomSidebar
            lectures={allLectures}
            activeLecture={activeLecture}
            chapters={activeChapters}
            activeChapterId={activeChapter.id}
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
    </div>
  );
}
