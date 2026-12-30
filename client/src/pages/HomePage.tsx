import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  Link2,
  Loader2,
  PlayCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import {
  MOCK_LECTURE_PROGRESS,
  MOCK_LECTURES,
  MOCK_USER_PROFILE,
} from "../data/mockAppData";
import {
  loadCustomLectures,
  resolveYoutubeLecture,
} from "../lib/youtube";
import type { AuthUser } from "../types/landing";

interface HomePageProps {
  user: AuthUser;
}

export function HomePage({ user }: HomePageProps) {
  const firstName = user.name.split(" ")[0];
  const navigate = useNavigate();
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const recentCustom = loadCustomLectures()[0];
  const currentLecture = recentCustom ?? MOCK_LECTURES[0];
  const resumeHref = recentCustom
    ? `/app/classroom?v=${recentCustom.id.replace(/^yt-/, "")}`
    : "/app/classroom";

  const handleStartYoutube = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { videoId } = await resolveYoutubeLecture(urlInput);
      navigate(`/app/classroom?v=${videoId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Please enter a valid YouTube URL."
      );
    } finally {
      setLoading(false);
    }
  };

  const quickStats = [
    {
      label: "Current streak",
      value: `${MOCK_USER_PROFILE.currentStreak} days`,
      icon: Flame,
      bg: "bg-peach text-peach-deep",
    },
    {
      label: "Lectures completed",
      value: `${MOCK_LECTURE_PROGRESS.totalCompleted}/${MOCK_LECTURE_PROGRESS.totalTarget}`,
      icon: BookOpen,
      bg: "bg-mint text-mint-deep",
    },
    {
      label: "Total study time",
      value: `${MOCK_USER_PROFILE.totalHours} hrs`,
      icon: Clock,
      bg: "bg-sky text-sky-deep",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner + Paste YouTube Link Box */}
      <section className="surface-card p-6 sm:p-8">
        <span className="inline-flex rounded-full bg-lavender-deep px-3 py-1 text-xs font-semibold text-sky-deep">
          Welcome back
        </span>
        <h1 className="mt-3 font-display text-3xl font-semibold text-foreground sm:text-4xl">
          Ready to continue, {firstName}?
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          "{MOCK_USER_PROFILE.quote}"
        </p>

        {/* Paste YouTube URL Form */}
        <form
          onSubmit={handleStartYoutube}
          className="mt-6 flex max-w-2xl flex-col gap-2"
        >
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-muted/70 p-2 sm:flex-row sm:items-center sm:rounded-full">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-2.5">
              <Link2 className="h-4 w-4 shrink-0 text-sky-deep" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste any YouTube lecture link (watch, youtu.be, shorts)..."
                aria-label="YouTube lecture URL"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading}
              className="shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          {error ? (
            <p role="alert" className="pl-2 text-xs font-medium text-peach-deep">
              {error}
            </p>
          ) : (
            <p className="pl-2 text-xs text-muted-foreground">
              Opens straight in your distraction-free Classroom with notes,
              chapters, quizzes & chat synced to that video.
            </p>
          )}
        </form>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link to={resumeHref}>
            <Button variant="secondary" size="sm">
              <PlayCircle className="h-4 w-4" />
              <span>Resume Classroom</span>
            </Button>
          </Link>
          <Link to="/app/profile">
            <Button variant="ghost" size="sm">
              <span>View Profile & Heatmap</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="surface-card flex items-center gap-4 p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.bg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-0.5 font-display text-2xl font-semibold text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Continue Watching Card */}
      <section className="surface-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-sky-deep">
              {currentLecture.course}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-foreground">
              {currentLecture.title}
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 w-48 overflow-hidden rounded-full bg-lavender-deep sm:w-64">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${currentLecture.progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {currentLecture.progressPercent}% done ·{" "}
                {currentLecture.durationLabel}
              </span>
            </div>
          </div>

          <Link to={resumeHref}>
            <Button variant="primary" size="sm">
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
