import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookmarkPlus,
  CheckCircle2,
  History,
  Play,
  Trash2,
} from "lucide-react";
import { Button } from "../ui/button";
import { AddToPlaylistModal } from "./AddToPlaylistModal";
import {
  buildClassroomHref,
  buildYoutubeThumbnail,
  formatSeconds,
} from "../../lib/libraryStore";
import type {
  PlaybackProgress,
  PlaylistItem,
  VideoEntry,
} from "../../types/app";

interface HistoryPanelProps {
  history: VideoEntry[];
  playlists: PlaylistItem[];
  playbackMap: Record<string, PlaybackProgress>;
  onDeleteItem: (videoId: string) => void;
  onClearHistory: () => void;
  onAddVideoToPlaylist: (playlistId: string, video: VideoEntry) => void;
  onCreatePlaylistWithVideo: (
    title: string,
    subject: string,
    video: VideoEntry
  ) => void;
}

export function HistoryPanel({
  history,
  playlists,
  playbackMap,
  onDeleteItem,
  onClearHistory,
  onAddVideoToPlaylist,
  onCreatePlaylistWithVideo,
}: HistoryPanelProps) {
  const [modalVideo, setModalVideo] = useState<VideoEntry | null>(null);

  const selectedIdsForModal = modalVideo
    ? playlists
        .filter((pl) => pl.videos?.some((v) => v.videoId === modalVideo.videoId))
        .map((pl) => pl.id)
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-foreground">
            Watch History
          </h3>
          <p className="text-xs text-muted-foreground">
            Videos not yet added to any playlist — click to resume in Classroom
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-peach/60 hover:text-peach-deep"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear history</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender-deep text-sky-deep">
            <History className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            No unorganized videos in history
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Any YouTube lecture you open without adding to a playlist will
            automatically appear here so you can resume anytime.
          </p>
          <Link to="/app/home" className="mt-1">
            <Button variant="secondary" size="sm">
              Paste a YouTube link
            </Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((video) => {
            const progress = playbackMap[video.videoId];
            const pct = progress?.progressPercent ?? 0;
            const resumeSec = progress?.currentTimeSec ?? 0;
            const isWatched = Boolean(progress?.completed);
            const thumb = video.thumbnailUrl || buildYoutubeThumbnail(video.videoId);

            return (
              <div
                key={video.videoId}
                className="group flex flex-col gap-3 rounded-2xl border border-border bg-muted/55 p-3 transition-colors hover:bg-lavender/55 sm:flex-row sm:items-center"
              >
                <Link
                  to={buildClassroomHref(video.videoId)}
                  className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-ink sm:w-40"
                >
                  <img
                    src={thumb}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-1.5 bottom-2 rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-semibold text-card">
                    {video.durationLabel}
                  </span>
                  {pct > 0 && (
                    <div className="absolute right-0 bottom-0 left-0 h-1 bg-card/30">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Link
                    to={buildClassroomHref(video.videoId)}
                    className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-sky-deep"
                  >
                    {video.title}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {video.course}
                  </p>

                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    {isWatched ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-[11px] font-semibold text-mint-deep">
                        <CheckCircle2 className="h-3 w-3" />
                        Watched
                      </span>
                    ) : resumeSec >= 5 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-lavender-deep px-2 py-0.5 text-[11px] font-semibold text-sky-deep">
                        <Play className="h-3 w-3 fill-current" />
                        Resume at {formatSeconds(resumeSec)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        Not started
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:flex-col sm:items-end md:flex-row md:items-center">
                  <button
                    type="button"
                    onClick={() => setModalVideo(video)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-lavender-deep"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5 text-sky-deep" />
                    <span>Add to playlist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(video.videoId)}
                    aria-label={`Remove ${video.title} from history`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-peach-deep/40 hover:bg-peach/60 hover:text-peach-deep"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Move-to-Playlist Modal */}
      <AddToPlaylistModal
        open={Boolean(modalVideo)}
        lectureTitle={modalVideo?.title ?? ""}
        playlists={playlists}
        selectedPlaylistIds={selectedIdsForModal}
        onTogglePlaylist={(playlistId) => {
          if (!modalVideo) return;
          onAddVideoToPlaylist(playlistId, modalVideo);
          setModalVideo(null);
        }}
        onCreatePlaylist={(title, subject) => {
          if (!modalVideo) return;
          onCreatePlaylistWithVideo(title, subject, modalVideo);
          setModalVideo(null);
        }}
        onClose={() => setModalVideo(null)}
      />
    </div>
  );
}
