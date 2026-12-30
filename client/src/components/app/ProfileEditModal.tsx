import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pencil, X } from "lucide-react";
import { Button } from "../ui/button";
import type { UserProfile } from "../../types/app";

interface ProfileEditModalProps {
  open: boolean;
  profile: UserProfile;
  onSave: (updates: Pick<UserProfile, "name" | "handle" | "bio" | "quote">) => void;
  onClose: () => void;
}

export function ProfileEditModal({
  open,
  profile,
  onSave,
  onClose,
}: ProfileEditModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [quote, setQuote] = useState(profile.quote);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setHandle(profile.handle);
      setBio(profile.bio);
      setQuote(profile.quote);
    }
  }, [open, profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onSave({
      name: trimmedName,
      handle: handle.trim() || profile.handle,
      bio: bio.trim(),
      quote: quote.trim() || profile.quote,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card-hover"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                <Pencil className="h-4 w-4 text-sky-deep" />
                <span>Edit Profile</span>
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

            <div className="mt-4 flex flex-col gap-3.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                Display name
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-muted/50 px-3 text-sm font-normal text-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                Handle
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-muted/50 px-3 text-sm font-normal text-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                Short bio
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="resize-none rounded-xl border border-border bg-muted/50 p-3 text-sm font-normal text-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                Daily study quote
                <input
                  type="text"
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-muted/50 px-3 text-sm font-normal text-foreground focus:border-primary focus:bg-card focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save changes
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
