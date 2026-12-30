import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock, Flame, PlayCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import {
  MOCK_LECTURE_PROGRESS,
  MOCK_LECTURES,
  MOCK_USER_PROFILE,
} from "../data/mockAppData";
import type { AuthUser } from "../types/landing";

interface HomePageProps {
  user: AuthUser;
}

export function HomePage({ user }: HomePageProps) {
  const firstName = user.name.split(" ")[0];
  const currentLecture = MOCK_LECTURES[0];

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
      {/* Welcome Banner */}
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to="/app/classroom">
            <Button variant="primary" size="md">
              <PlayCircle className="h-4 w-4" />
              <span>Resume Classroom</span>
            </Button>
          </Link>
          <Link to="/app/profile">
            <Button variant="secondary" size="md">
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
                {currentLecture.progressPercent}% done · {currentLecture.durationLabel}
              </span>
            </div>
          </div>

          <Link to="/app/classroom">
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