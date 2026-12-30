import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  ListVideo,
} from "lucide-react";
import {
  MOCK_NOTIFICATIONS,
  MOCK_PLAYLISTS,
  MOCK_SAVED_NOTES,
  MOCK_SUBJECTS,
  MOCK_WEEKLY_HOURS,
} from "../../data/mockAppData";
import { cn } from "../../lib/utils";
import type {
  NotificationItem,
  PlaylistItem,
  ProfileMenuKey,
} from "../../types/app";

const MENU_ITEMS: {
  id: ProfileMenuKey;
  label: string;
  icon: typeof ListVideo;
}[] = [
  { id: "playlists", label: "Playlists", icon: ListVideo },
  { id: "subjects", label: "Subjects / Topics", icon: Layers },
  { id: "study-stats", label: "Study Stats", icon: Clock },
  { id: "notes", label: "Notes Created", icon: FileText },
  { id: "notifications", label: "Notifications", icon: Bell },
];

interface ProfileDetailsPanelProps {
  totalHours: number;
  playlists?: PlaylistItem[];
  notifications?: NotificationItem[];
  onMarkAllRead?: () => void;
}

export function ProfileDetailsPanel({
  totalHours,
  playlists = MOCK_PLAYLISTS,
  notifications: remoteNotifications,
  onMarkAllRead,
}: ProfileDetailsPanelProps) {
  const [activeKey, setActiveKey] = useState<ProfileMenuKey>("playlists");
  const [collapsed, setCollapsed] = useState(false);
  const [localNotifications, setLocalNotifications] =
    useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const shouldReduceMotion = useReducedMotion();

  const notifications = remoteNotifications ?? localNotifications;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const maxWeeklyHours = Math.max(...MOCK_WEEKLY_HOURS.map((w) => w.hours), 1);

  const handleMarkAllRead = () => {
    if (onMarkAllRead) {
      onMarkAllRead();
    } else {
      setLocalNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  return (
    <section
      className={cn(
        "grid grid-cols-1 gap-5",
        collapsed
          ? "lg:grid-cols-[76px_minmax(0,1fr)]"
          : "lg:grid-cols-[250px_minmax(0,1fr)]"
      )}
    >
      {/* Left Collapsible Menu (matches wireframe '>' arrow) */}
      <aside className="surface-card flex flex-col gap-2 p-3">
        <div className="hidden items-center justify-between px-2 py-1 lg:flex">
          {!collapsed && (
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Library
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-muted text-foreground transition-colors hover:bg-lavender-deep",
              collapsed && "mx-auto"
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav
          aria-label="Profile sections"
          className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => setActiveKey(item.id)}
                className={cn(
                  "relative flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  isActive
                    ? "bg-lavender-deep font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  collapsed && "lg:justify-center lg:px-0"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive && "text-sky-deep"
                  )}
                />
                {!collapsed && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
                {!collapsed && item.id === "notifications" && unreadCount > 0 && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-peach-deep px-1.5 text-[10px] font-semibold text-card">
                    {unreadCount}
                  </span>
                )}
                {collapsed && item.id === "notifications" && unreadCount > 0 && (
                  <span className="absolute top-2 right-2 hidden h-2 w-2 rounded-full bg-peach-deep lg:block" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Dynamic Content Panel */}
      <div className="surface-card min-h-[290px] p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {activeKey === "playlists" && (
            <motion.div
              key="playlists"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    Your Playlists
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Structured learning paths saved for revision
                  </p>
                </div>
                <Link
                  to="/app/classroom"
                  className="inline-flex items-center gap-1 rounded-full bg-lavender-deep px-3 py-1.5 text-xs font-semibold text-sky-deep hover:bg-primary/30"
                >
                  Open Classroom
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {playlists.map((pl) => {
                  const pct = Math.round(
                    (pl.completedCount / Math.max(pl.lectureCount, 1)) * 100
                  );
                  return (
                    <div
                      key={pl.id}
                      className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/60 p-4"
                    >
                      <span className="w-fit rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-semibold text-sky-deep">
                        {pl.subject}
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">
                          {pl.title}
                        </h4>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {pl.completedCount} / {pl.lectureCount} lectures done
                        </p>
                      </div>
                      <div className="mt-auto flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-lavender-deep">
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
            </motion.div>
          )}

          {activeKey === "subjects" && (
            <motion.div
              key="subjects"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-4"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Subjects & Topics
                </h3>
                <p className="text-xs text-muted-foreground">
                  Time invested across core focus areas
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {MOCK_SUBJECTS.map((subj) => {
                  const pct = Math.round((subj.hours / Math.max(totalHours, 1)) * 100);
                  return (
                    <div
                      key={subj.name}
                      className="rounded-2xl border border-border bg-muted/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                          <BookOpen className="h-4 w-4 text-sky-deep" />
                          {subj.name}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {subj.lectures} lectures · {subj.hours} hrs ({pct}%)
                        </span>
                      </div>
                      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-lavender-deep">
                        <div
                          className={cn("h-full rounded-full", subj.colorClass)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeKey === "study-stats" && (
            <motion.div
              key="study-stats"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    Total Study Stats
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Weekly consistency breakdown
                  </p>
                </div>
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-mint-deep">
                  {totalHours} hrs lifetime
                </span>
              </div>

              <div className="flex h-44 items-end gap-3 rounded-2xl border border-border bg-muted/50 px-5 pt-6 pb-4">
                {MOCK_WEEKLY_HOURS.map((bar) => (
                  <div
                    key={bar.day}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {bar.hours}h
                    </span>
                    <div
                      className={cn(
                        "w-full max-w-[44px] rounded-t-xl transition-all",
                        bar.hours >= 2.8 ? "bg-sky-deep" : "bg-primary/80"
                      )}
                      style={{
                        height: `${Math.max((bar.hours / maxWeeklyHours) * 100, 12)}%`,
                      }}
                    />
                    <span className="text-xs font-medium text-foreground">
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeKey === "notes" && (
            <motion.div
              key="notes"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-4"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Notes Created
                </h3>
                <p className="text-xs text-muted-foreground">
                  Recent lecture summaries synced with your classroom notepad
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {MOCK_SAVED_NOTES.map((note) => (
                  <Link
                    key={note.id}
                    to="/app/classroom"
                    className="flex flex-col gap-2 rounded-2xl border border-border bg-muted/60 p-4 transition-colors hover:bg-lavender"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="truncate text-sm font-semibold text-foreground">
                        {note.lectureTitle}
                      </h4>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {note.updatedAt}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {note.preview}
                    </p>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}

          {activeKey === "notifications" && (
            <motion.div
              key="notifications"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    Notification History
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {unreadCount > 0
                      ? `${unreadCount} unread updates`
                      : "All caught up"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-lavender-deep"
                  >
                    <CheckCheck className="h-3.5 w-3.5 text-mint-deep" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                {notifications.map((nt) => (
                  <div
                    key={nt.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3",
                      nt.read
                        ? "border-border bg-muted/40"
                        : "border-primary/40 bg-lavender"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          nt.read ? "bg-muted-foreground/40" : "bg-peach-deep"
                        )}
                      />
                      <p className="text-sm font-medium text-foreground">
                        {nt.title}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {nt.timeAgo}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
