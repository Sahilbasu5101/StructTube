import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookmarkPlus, Check, Plus, X } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import type { PlaylistItem } from "../../types/app";

interface AddToPlaylistModalProps {
  open: boolean;
  lectureTitle: string;
  playlists: PlaylistItem[];
  selectedPlaylistIds: string[];
  onTogglePlaylist: (playlistId: string) => void;
  onCreatePlaylist: (title: string, subject: string) => void;
  onClose: () => void;
}

export function AddToPlaylistModal({
  open,
  lectureTitle,
  playlists,
  selectedPlaylistIds,
  onTogglePlaylist,
  onCreatePlaylist,
  onClose,
}: AddToPlaylistModalProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("General");
  const shouldReduceMotion = useReducedMotion();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onCreatePlaylist(trimmed, newSubject.trim() || "General");
    setNewTitle("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Add lecture to playlist"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card-hover"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-deep">
                  <BookmarkPlus className="h-4 w-4" />
                  <span>Save to playlist</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground">
                  {lectureTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Existing Playlists */}
            <div className="mt-4 flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
              {playlists.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-5 text-center text-xs text-muted-foreground">
                  No playlists yet. Create your first playlist below to save
                  this video.
                </div>
              ) : (
                playlists.map((pl) => {
                  const isSelected = selectedPlaylistIds.includes(pl.id);
                  const count = pl.videos?.length ?? pl.lectureCount;
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => onTogglePlaylist(pl.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors",
                        isSelected
                          ? "border-primary/60 bg-lavender-deep"
                          : "border-border bg-muted/60 hover:bg-muted"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {pl.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {pl.subject} · {count}{" "}
                          {count === 1 ? "video" : "videos"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-transparent"
                        )}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Create New Playlist */}
            <form
              onSubmit={handleCreate}
              className="mt-4 flex flex-col gap-2 border-t border-border pt-4"
            >
              <p className="text-xs font-semibold text-muted-foreground">
                Create new playlist
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Playlist title"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-muted/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Subject"
                  className="h-10 w-24 rounded-xl border border-border bg-muted/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </div>
              <div className="mt-1 flex items-center justify-end gap-2">
                <Button type="submit" variant="secondary" size="sm">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add new</span>
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={onClose}>
                  Done
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
