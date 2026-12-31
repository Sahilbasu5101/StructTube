import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Circle, Clock, ListVideo, Play } from "lucide-react";
import type { ChapterItem, Lecture } from "../../types/app";
import { cn } from "../../lib/utils";

type SidebarMode = "chapters" | "queue";

interface ClassroomSidebarProps {
  lectures: Lecture[];
  activeLecture: Lecture;
  chapters: ChapterItem[];
  activeChapterId: string;
  activePlaylistTitle?: string;
  onSelectChapter: (chapterId: string) => void;
  onToggleChapterComplete: (chapterId: string) => void;
  onSelectLecture: (lectureId: string) => void;
}

export function ClassroomSidebar({
  lectures,
  activeLecture,
  chapters,
  activeChapterId,
  activePlaylistTitle,
  onSelectChapter,
  onToggleChapterComplete,
  onSelectLecture,
}: ClassroomSidebarProps) {
  const [mode, setMode] = useState<SidebarMode>("chapters");
  const shouldReduceMotion = useReducedMotion();

  const completedCount = chapters.filter((ch) => ch.completed).length;

  return (
    <aside className="surface-card flex h-full flex-col overflow-hidden p-4 lg:max-h-[560px]">
      {/* Segmented Toggle: Chapters | Up Next */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <div
          role="tablist"
          aria-label="Sidebar view"
          className="inline-flex rounded-full border border-border bg-muted p-1"
        >
          {(
            [
              { id: "chapters", label: "Chapters" },
              { id: "queue", label: "Up next" },
            ] as const
          ).map((item) => {
            const isActive = mode === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setMode(item.id)}
                className={cn(
                  "relative cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="classroomSidebarPill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 32 }
                    }
                    className="absolute inset-0 -z-0 rounded-full bg-card shadow-[0_2px_8px_-2px_rgb(52_22_94/0.18)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-semibold text-muted-foreground">
          {mode === "chapters"
            ? `${completedCount}/${chapters.length} done`
            : `${lectures.length} videos`}
        </span>
      </div>

      {/* Active Playlist Context Pill */}
      {mode === "queue" && activePlaylistTitle && (
        <div className="mb-2.5 flex items-center gap-1.5 rounded-xl bg-lavender px-3 py-1.5 text-[11px] font-semibold text-sky-deep">
          <ListVideo className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Playlist: {activePlaylistTitle}</span>
        </div>
      )}

      {/* Scrollable Stack */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pr-1">
        {mode === "chapters"
          ? chapters.map((chapter, index) => {
              const isActive = chapter.id === activeChapterId;
              return (
                <div
                  key={chapter.id}
                  className={cn(
                    "group flex items-start gap-3 rounded-2xl border p-3.5 transition-all",
                    isActive
                      ? "border-primary/60 bg-lavender-deep shadow-[0_8px_20px_-14px_rgb(109_79_196/0.55)]"
                      : chapter.completed
                      ? "border-mint-deep/20 bg-mint/55 hover:bg-mint/85"
                      : "border-border bg-muted/70 hover:bg-muted"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onToggleChapterComplete(chapter.id)}
                    aria-label={
                      chapter.completed
                        ? `Mark "${chapter.title}" incomplete`
                        : `Mark "${chapter.title}" complete`
                    }
                    className="mt-0.5 shrink-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {chapter.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-mint-deep" />
                    ) : isActive ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                      </span>
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground/70 transition-colors group-hover:text-sky-deep" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectChapter(chapter.id)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-sky-deep">
                        {chapter.startTime}
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {chapter.duration}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-1 text-sm leading-snug",
                        isActive
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/90"
                      )}
                    >
                      {index + 1}. {chapter.title}
                    </p>
                  </button>
                </div>
              );
            })
          : lectures.map((lecture) => {
              const isCurrent = lecture.id === activeLecture.id;
              return (
                <button
                  key={lecture.id}
                  type="button"
                  onClick={() => onSelectLecture(lecture.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-2 rounded-2xl border p-3.5 text-left transition-all",
                    isCurrent
                      ? "border-primary/60 bg-lavender-deep shadow-[0_8px_20px_-14px_rgb(109_79_196/0.55)]"
                      : "border-border bg-muted/70 hover:bg-muted"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-sky-deep capitalize">
                      <ListVideo className="h-3 w-3" />
                      {lecture.lengthType}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {lecture.durationLabel}
                    </span>
                  </div>
                  <p className="text-sm leading-snug font-semibold text-foreground">
                    {lecture.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{lecture.course}</p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-card">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${lecture.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {lecture.progressPercent}%
                    </span>
                  </div>
                </button>
              );
            })}
      </div>
    </aside>
  );
}
