import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ListVideo,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { CreatePlaylistModal } from "./CreatePlaylistModal";
import {
  buildClassroomHref,
  buildYoutubeThumbnail,
  formatSeconds,
} from "../../lib/libraryStore";
import type { PlaybackProgress, PlaylistItem } from "../../types/app";

interface PlaylistLibraryPanelProps {
  playlists: PlaylistItem[];
  playbackMap: Record<string, PlaybackProgress>;
  onCreatePlaylist: (payload: {
    title: string;
    subject: string;
    description: string;
  }) => void;
  onUpdatePlaylist: (
    playlistId: string,
    payload: { title?: string; subject?: string; description?: string }
  ) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onRemoveVideo: (playlistId: string, videoId: string) => void;
}

export function PlaylistLibraryPanel({
  playlists,
  playbackMap,
  onCreatePlaylist,
  onUpdatePlaylist,
  onDeletePlaylist,
  onRemoveVideo,
}: PlaylistLibraryPanelProps) {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null
  );
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<PlaylistItem | null>(
    null
  );
  const [inlineRename, setInlineRename] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectedPlaylist = selectedPlaylistId
    ? playlists.find((pl) => pl.id === selectedPlaylistId) ?? null
    : null;

  useEffect(() => {
    if (selectedPlaylistId && !selectedPlaylist) {
      setSelectedPlaylistId(null);
    }
  }, [selectedPlaylistId, selectedPlaylist]);

  useEffect(() => {
    setInlineRename(false);
    setConfirmDeleteId(null);
    if (selectedPlaylist) {
      setRenameDraft(selectedPlaylist.title);
    }
  }, [selectedPlaylistId, selectedPlaylist?.title]);

  const handleSaveInlineRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlaylist) return;
    const trimmed = renameDraft.trim();
    if (!trimmed) return;
    onUpdatePlaylist(selectedPlaylist.id, { title: trimmed });
    setInlineRename(false);
  };

  // ---------- Detail View (YouTube Playlist Watchlist) ----------
  if (selectedPlaylist) {
    const videos = selectedPlaylist.videos ?? [];
    const firstVideo = videos[0] ?? null;
    const coverThumb = firstVideo
      ? firstVideo.thumbnailUrl || buildYoutubeThumbnail(firstVideo.videoId)
      : null;

    // Pick first unfinished video (or first video overall) for Play/Resume CTA
    const resumeTarget =
      videos.find((v) => !playbackMap[v.videoId]?.completed) ?? firstVideo;
    const completedCount = videos.filter(
      (v) => playbackMap[v.videoId]?.completed
    ).length;
    const pct =
      videos.length > 0 ? Math.round((completedCount / videos.length) * 100) : 0;

    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedPlaylistId(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-lavender-deep"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All playlists</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEditingPlaylist(selectedPlaylist)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-lavender-deep"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit details</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDeleteId === selectedPlaylist.id) {
                  onDeletePlaylist(selectedPlaylist.id);
                  setSelectedPlaylistId(null);
                  setConfirmDeleteId(null);
                } else {
                  setConfirmDeleteId(selectedPlaylist.id);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-peach-deep transition-colors hover:bg-peach/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                {confirmDeleteId === selectedPlaylist.id
                  ? "Confirm delete"
                  : "Delete"}
              </span>
            </button>
          </div>
        </div>

        {/* Playlist Header Banner */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/55 p-4 sm:flex-row sm:items-center">
          <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-lavender-deep sm:w-44">
            {coverThumb ? (
              <img
                src={coverThumb}
                alt={selectedPlaylist.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sky-deep">
                <ListVideo className="h-8 w-8" />
              </div>
            )}
            <span className="absolute right-1.5 bottom-1.5 rounded-md bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-card">
              {videos.length} {videos.length === 1 ? "video" : "videos"}
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="w-fit rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-semibold text-sky-deep">
              {selectedPlaylist.subject}
            </span>

            {inlineRename ? (
              <form
                onSubmit={handleSaveInlineRename}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  autoFocus
                  maxLength={100}
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-primary bg-card px-3 text-sm font-semibold text-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Save title"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInlineRename(false);
                    setRenameDraft(selectedPlaylist.title);
                  }}
                  aria-label="Cancel rename"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h3 className="truncate font-display text-xl font-semibold text-foreground">
                  {selectedPlaylist.title}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setRenameDraft(selectedPlaylist.title);
                    setInlineRename(true);
                  }}
                  aria-label="Rename playlist"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {selectedPlaylist.description && (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {selectedPlaylist.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-2">
                <div className="h-2 w-28 overflow-hidden rounded-full bg-lavender-deep">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {completedCount}/{videos.length} watched
                </span>
              </div>

              {resumeTarget && (
                <Link
                  to={buildClassroomHref(
                    resumeTarget.videoId,
                    selectedPlaylist.id
                  )}
                >
                  <Button variant="primary" size="sm">
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>
                      {playbackMap[resumeTarget.videoId]?.currentTimeSec >= 5 &&
                      !playbackMap[resumeTarget.videoId]?.completed
                        ? "Resume"
                        : "Play all"}
                    </span>
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Ordered Saved Videos List */}
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-8 text-center">
            <ListVideo className="h-6 w-6 text-sky-deep" />
            <p className="text-sm font-semibold text-foreground">
              This playlist is empty
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Open any video in Classroom and click "Add to playlist", or move a
              saved video from your History tab.
            </p>
            <Link to="/app/classroom" className="mt-1">
              <Button variant="secondary" size="sm">
                Open Classroom
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {videos.map((video, index) => {
              const progress = playbackMap[video.videoId];
              const vPct = progress?.progressPercent ?? 0;
              const resumeSec = progress?.currentTimeSec ?? 0;
              const isWatched = Boolean(progress?.completed);
              const thumb =
                video.thumbnailUrl || buildYoutubeThumbnail(video.videoId);

              return (
                <div
                  key={video.videoId}
                  className="group flex flex-col gap-3 rounded-2xl border border-border bg-muted/55 p-3 transition-colors hover:bg-lavender/55 sm:flex-row sm:items-center"
                >
                  <span className="hidden w-5 shrink-0 text-center text-xs font-semibold text-muted-foreground sm:block">
                    {index + 1}
                  </span>

                  <Link
                    to={buildClassroomHref(video.videoId, selectedPlaylist.id)}
                    className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-ink sm:w-36"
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
                    {vPct > 0 && (
                      <div className="absolute right-0 bottom-0 left-0 h-1 bg-card/30">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${Math.min(100, vPct)}%` }}
                        />
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link
                      to={buildClassroomHref(video.videoId, selectedPlaylist.id)}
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

                  <button
                    type="button"
                    onClick={() => onRemoveVideo(selectedPlaylist.id, video.videoId)}
                    aria-label={`Remove ${video.title} from ${selectedPlaylist.title}`}
                    title="Remove from playlist"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center self-end rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-peach-deep/40 hover:bg-peach/60 hover:text-peach-deep sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <CreatePlaylistModal
          open={Boolean(editingPlaylist)}
          mode="edit"
          initialValues={
            editingPlaylist
              ? {
                  title: editingPlaylist.title,
                  subject: editingPlaylist.subject,
                  description: editingPlaylist.description,
                }
              : undefined
          }
          onSubmit={(payload) => {
            if (!editingPlaylist) return;
            onUpdatePlaylist(editingPlaylist.id, payload);
          }}
          onClose={() => setEditingPlaylist(null)}
        />
      </div>
    );
  }

  // ---------- Master Playlist Grid View ----------
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-foreground">
            Your Playlists
          </h3>
          <p className="text-xs text-muted-foreground">
            Click any playlist to view saved videos, rename, or resume watching
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setCreateModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New playlist</span>
          </Button>
          <Link
            to="/app/classroom"
            className="inline-flex items-center gap-1 rounded-full bg-lavender-deep px-3 py-1.5 text-xs font-semibold text-sky-deep hover:bg-primary/30"
          >
            Open Classroom
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender-deep text-sky-deep">
            <ListVideo className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            No playlists yet
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Create your first playlist with your favorite name and start saving
            YouTube lectures manually.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCreateModalOpen(true)}
            className="mt-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create playlist</span>
          </Button>
        </div>
      ) : (
        <div className="grid auto-rows-min grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {playlists.map((pl) => {
            const videos = pl.videos ?? [];
            const count = videos.length;
            const completed = videos.filter(
              (v) => playbackMap[v.videoId]?.completed
            ).length;
            const pct = count > 0 ? Math.round((completed / count) * 100) : 0;
            const coverThumb = videos[0]
              ? videos[0].thumbnailUrl || buildYoutubeThumbnail(videos[0].videoId)
              : null;

            return (
              <div
                key={pl.id}
                className="group flex flex-col gap-3 rounded-2xl border border-border bg-muted/60 p-3.5 transition-all hover:border-primary/40 hover:bg-lavender/50"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPlaylistId(pl.id)}
                  className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl bg-lavender-deep text-left"
                >
                  {coverThumb ? (
                    <img
                      src={coverThumb}
                      alt={pl.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-sky-deep">
                      <ListVideo className="h-7 w-7" />
                      <span className="text-[11px] font-medium">Empty</span>
                    </div>
                  )}
                  <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-card">
                    <ListVideo className="h-3 w-3" />
                    {count} {count === 1 ? "video" : "videos"}
                  </span>
                </button>

                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPlaylistId(pl.id)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <span className="inline-block rounded-full bg-sky px-2.5 py-0.5 text-[10px] font-semibold text-sky-deep">
                      {pl.subject}
                    </span>
                    <h4 className="mt-1.5 line-clamp-1 text-sm font-semibold text-foreground group-hover:text-sky-deep">
                      {pl.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {completed} / {count} watched
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingPlaylist(pl);
                      }}
                      aria-label={`Edit ${pl.title}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirmDeleteId === pl.id) {
                          onDeletePlaylist(pl.id);
                          setConfirmDeleteId(null);
                        } else {
                          setConfirmDeleteId(pl.id);
                        }
                      }}
                      aria-label={`Delete ${pl.title}`}
                      title={
                        confirmDeleteId === pl.id
                          ? "Click again to confirm delete"
                          : "Delete playlist"
                      }
                      className={
                        confirmDeleteId === pl.id
                          ? "flex h-7 cursor-pointer items-center justify-center rounded-lg bg-peach-deep px-2 text-[10px] font-semibold text-card"
                          : "flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-peach/70 hover:text-peach-deep"
                      }
                    >
                      {confirmDeleteId === pl.id ? (
                        "Delete?"
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-lavender-deep">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-foreground">
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreatePlaylistModal
        open={createModalOpen}
        mode="create"
        onSubmit={onCreatePlaylist}
        onClose={() => setCreateModalOpen(false)}
      />

      <CreatePlaylistModal
        open={Boolean(editingPlaylist)}
        mode="edit"
        initialValues={
          editingPlaylist
            ? {
                title: editingPlaylist.title,
                subject: editingPlaylist.subject,
                description: editingPlaylist.description,
              }
            : undefined
        }
        onSubmit={(payload) => {
          if (!editingPlaylist) return;
          onUpdatePlaylist(editingPlaylist.id, payload);
        }}
        onClose={() => setEditingPlaylist(null)}
      />
    </div>
  );
}
