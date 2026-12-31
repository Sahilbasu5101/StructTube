import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ListVideo, Plus, Save, X } from "lucide-react";
import { Button } from "../ui/button";

interface CreatePlaylistModalProps {
  open: boolean;
  mode?: "create" | "edit";
  initialValues?: {
    title: string;
    subject: string;
    description?: string;
  };
  onSubmit: (payload: {
    title: string;
    subject: string;
    description: string;
  }) => void;
  onClose: () => void;
}

export function CreatePlaylistModal({
  open,
  mode = "create",
  initialValues,
  onSubmit,
  onClose,
}: CreatePlaylistModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("General");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initialValues?.title ?? "");
    setSubject(initialValues?.subject ?? "General");
    setDescription(initialValues?.description ?? "");
  }, [open, initialValues]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onSubmit({
      title: trimmedTitle,
      subject: subject.trim() || "General",
      description: description.trim(),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={mode === "edit" ? "Edit playlist" : "Create new playlist"}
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
                  <ListVideo className="h-4 w-4" />
                  <span>
                    {mode === "edit" ? "Edit playlist" : "New playlist"}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                  {mode === "edit"
                    ? "Rename or update details for this playlist."
                    : "Give your playlist a custom name to organize lectures."}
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

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Playlist name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. System Design Mastery"
                  className="h-10 rounded-xl border border-border bg-muted/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Subject / tag
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. AI / ML, DSA, Core CS"
                  className="h-10 rounded-xl border border-border bg-muted/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Description{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short note about what you're saving here..."
                  className="resize-none rounded-xl border border-border bg-muted/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  {mode === "edit" ? (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>Save changes</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create playlist</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
