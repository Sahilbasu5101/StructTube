import { useEffect, useState } from "react";
import { Award, Lock, Pencil, Quote } from "lucide-react";
import { LectureProgressRing } from "../components/app/LectureProgressRing";
import { StudyHeatmap } from "../components/app/StudyHeatmap";
import { ProfileDetailsPanel } from "../components/app/ProfileDetailsPanel";
import { ProfileEditModal } from "../components/app/ProfileEditModal";
import {
  MOCK_BADGES,
  MOCK_HEATMAP,
  MOCK_LECTURE_PROGRESS,
  MOCK_NOTIFICATIONS,
  MOCK_PLAYLISTS,
  MOCK_USER_PROFILE,
} from "../data/mockAppData";
import {
  fetchWorkspace,
  markRemoteNotificationsRead,
  patchRemoteProfile,
} from "../lib/workspaceApi";
import { cn } from "../lib/utils";
import type {
  BadgeItem,
  NotificationItem,
  PlaylistItem,
  UserProfile,
} from "../types/app";

const PROFILE_STORAGE_KEY = "structtube_user_profile";

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      return { ...MOCK_USER_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
    }
  } catch {
    // Fallback to mock defaults
  }
  return MOCK_USER_PROFILE;
}

function getDiamondStyles(badge: BadgeItem) {
  const sizeClass =
    badge.level === 1
      ? "h-12 w-12"
      : badge.level === 2
      ? "h-16 w-16"
      : "h-20 w-20";

  const colorClass =
    badge.level === 1
      ? "bg-mint border-mint-deep/40 text-mint-deep"
      : badge.level === 2
      ? "bg-sky border-sky-deep/40 text-sky-deep"
      : "bg-peach border-peach-deep/40 text-peach-deep";

  return { sizeClass, colorClass };
}

interface ProfilePageProps {
  userId?: string;
}

export function ProfilePage({ userId }: ProfilePageProps) {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(MOCK_PLAYLISTS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem>(MOCK_BADGES[1]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchWorkspace(userId)
      .then(({ workspace }) => {
        if (!active) return;
        setProfile((prev) => ({
          ...prev,
          handle: workspace.profile.handle || prev.handle,
          bio: workspace.profile.bio || prev.bio,
          quote: workspace.profile.quote || prev.quote,
        }));
        if (workspace.playlists.length > 0) {
          setPlaylists(workspace.playlists);
        }
        if (workspace.notifications.length > 0) {
          setNotifications(workspace.notifications);
        }
      })
      .catch(() => {
        // Keep localStorage/mock data offline
      });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile]);

  const handleSaveProfile = (
    updates: Pick<UserProfile, "name" | "handle" | "bio" | "quote">
  ) => {
    const initials = updates.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setProfile((prev) => ({
      ...prev,
      ...updates,
      avatarInitials: initials || prev.avatarInitials,
    }));
    if (userId) {
      patchRemoteProfile(userId, {
        handle: updates.handle,
        bio: updates.bio,
        quote: updates.quote,
      }).catch(() => {
        // Changes remain persisted in localStorage offline
      });
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (userId) {
      markRemoteNotificationsRead(userId).catch(() => {
        // Optimistic update stays intact offline
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Row: Identity Card + Tiered Badges Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
        {/* Profile Identity Card */}
        <section className="surface-card relative flex flex-col justify-between gap-4 p-6">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="absolute top-5 right-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-lavender-deep"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-primary/50 bg-peach font-display text-2xl font-semibold text-peach-deep shadow-card">
              {profile.avatarInitials}
            </div>
            <div className="min-w-0 pr-16">
              <h1 className="font-display text-2xl font-semibold text-foreground">
                {profile.name}
              </h1>
              <p className="text-xs font-medium text-sky-deep">
                {profile.handle}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {profile.bio}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="italic">"{profile.quote}"</span>
          </div>
        </section>

        {/* Badges Level Card (3 growing diamond tiers matching wireframe) */}
        <section className="surface-card flex flex-col justify-between gap-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Badges Level
              </h2>
              <p className="text-xs text-muted-foreground">
                Select a diamond to inspect tier criteria
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-lavender-deep px-3 py-1 text-xs font-semibold text-sky-deep">
              <Award className="h-3.5 w-3.5" />
              {MOCK_BADGES.filter((b) => b.unlocked).length}/{MOCK_BADGES.length}{" "}
              unlocked
            </span>
          </div>

          {/* 3 Increasing Diamond Tiers */}
          <div className="flex flex-wrap items-center justify-around gap-6 py-3">
            {MOCK_BADGES.map((badge) => {
              const { sizeClass, colorClass } = getDiamondStyles(badge);
              const isSelected = selectedBadge.id === badge.id;
              return (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => setSelectedBadge(badge)}
                  className="group flex cursor-pointer flex-col items-center gap-3 focus-visible:outline-none"
                >
                  <div
                    className={cn(
                      "flex rotate-45 items-center justify-center rounded-2xl border-2 transition-all duration-200 group-hover:scale-105",
                      sizeClass,
                      colorClass,
                      !badge.unlocked && "opacity-65 grayscale-[30%]",
                      isSelected &&
                        "ring-2 ring-primary ring-offset-4 ring-offset-card"
                    )}
                  >
                    <div className="-rotate-45">
                      {badge.unlocked ? (
                        <Award
                          className={
                            badge.level === 1
                              ? "h-5 w-5"
                              : badge.level === 2
                              ? "h-6 w-6"
                              : "h-7 w-7"
                          }
                        />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    {badge.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Badge Details Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs">
            <div>
              <span className="font-semibold text-foreground">
                {selectedBadge.name}:
              </span>{" "}
              <span className="text-muted-foreground">
                {selectedBadge.description}
              </span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 font-semibold",
                selectedBadge.unlocked
                  ? "bg-mint text-mint-deep"
                  : "bg-peach text-peach-deep"
              )}
            >
              {selectedBadge.progressText}
            </span>
          </div>
        </section>
      </div>

      {/* Middle Row: Donut Progress Ring + Activity Heatmap */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.55fr)]">
        <LectureProgressRing stats={MOCK_LECTURE_PROGRESS} />
        <StudyHeatmap
          days={MOCK_HEATMAP}
          activeDays={profile.activeDays}
          maxStreak={profile.maxStreak}
        />
      </div>

      {/* Bottom Row: Collapsible Master-Detail Library Panel */}
      <ProfileDetailsPanel
        totalHours={profile.totalHours}
        playlists={playlists}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
      />

      {/* Edit Profile Modal */}
      <ProfileEditModal
        open={editOpen}
        profile={profile}
        onSave={handleSaveProfile}
        onClose={() => setEditOpen(false)}
      />
    </div>
  );
}
