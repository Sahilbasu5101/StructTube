import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Flame,
  HelpCircle,
  Home,
  Lock,
  Play,
} from "lucide-react";
import {
  DASHBOARD_CHAPTERS,
  WEEKLY_STUDY_BARS,
} from "../../data/landingData";
import type { LandingData } from "../../types/landing";
import { cn } from "../../lib/utils";
import { EASE_CALM } from "./reveal";

interface DashboardPreviewProps {
  featuredLecture: LandingData["featuredLecture"];
}

const QUIZ_OPTIONS = [
  { id: "a", label: "The gradient of loss per weight", correct: true },
  { id: "b", label: "The optimal learning rate", correct: false },
  { id: "c", label: "The number of hidden units", correct: false },
];

export function DashboardPreview({ featuredLecture }: DashboardPreviewProps) {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(3);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("a");
  const shouldReduceMotion = useReducedMotion();

  const floatAnimation = shouldReduceMotion
    ? undefined
    : {
        y: [0, -6, 0],
      };

  return (
    <div className="relative mx-auto w-full max-w-5xl text-left">
      {/* Top-left floating badge */}
      <motion.div
        aria-hidden="true"
        animate={floatAnimation}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-4 left-4 z-20 hidden items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-card lg:flex"
      >
        <span className="flex h-2 w-2 rounded-full bg-mint-deep" />
        12 chapters generated from a 4h 52m lecture
      </motion.div>

      {/* Bottom-right floating badge */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                y: [0, 6, 0],
              }
        }
        transition={{
          duration: 6,
          delay: 1.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-6 -bottom-4 z-20 hidden items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-card lg:flex"
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-mint-deep" />
        Notes synced to exact timestamps
      </motion.div>

      {/* App Window */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-shadow duration-300 hover:shadow-card-hover">
        {/* Window Chrome */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-b border-border bg-muted px-4 py-3 sm:px-5"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-peach-deep/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint-deep/60" />
          </div>
          <div className="flex max-w-[75%] items-center gap-1.5 truncate rounded-full border border-border bg-card px-3.5 py-1 text-[11px] font-medium text-muted-foreground">
            <Lock className="h-3 w-3 shrink-0" />
            <span className="truncate">
              app.structtube.study/lecture/deep-learning-fundamentals
            </span>
          </div>
          <div className="hidden w-12 sm:block" />
        </div>

        {/* App Interior */}
        <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-[190px_minmax(0,1fr)_235px]">
          {/* Left Sidebar */}
          <aside
            aria-hidden="true"
            className="hidden flex-col justify-between gap-6 border-r border-border pr-4 lg:flex"
          >
            <div className="flex flex-col gap-1">
              {[
                { label: "Dashboard", icon: Home, active: false },
                { label: "My lectures", icon: Play, active: true },
                { label: "Notes", icon: BookOpen, active: false },
                { label: "Quizzes", icon: HelpCircle, active: false },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium",
                      item.active
                        ? "bg-lavender-deep text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Streak Card */}
            <div className="rounded-2xl border border-border bg-peach p-3.5 text-foreground">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-peach-deep">
                <Flame className="h-3.5 w-3.5" />
                <span>{featuredLecture.streakDays}-day streak</span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Keep your daily block alive
              </p>
              <div className="mt-3 flex items-center gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                  <motion.span
                    key={day}
                    initial={shouldReduceMotion ? false : { scaleY: 0.2, opacity: 0.4 }}
                    whileInView={{ scaleY: 1, opacity: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.45,
                      delay: 0.05 * day,
                      ease: EASE_CALM,
                    }}
                    className={cn(
                      "h-2.5 flex-1 rounded-full",
                      day <= featuredLecture.streakDays
                        ? "bg-peach-deep"
                        : "bg-card/80"
                    )}
                  />
                ))}
              </div>
            </div>
          </aside>

          {/* Center Main Lecture Column */}
          <div className="flex min-w-0 flex-col gap-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {featuredLecture.course}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-semibold text-foreground sm:text-xl">
                  {featuredLecture.title}
                </h3>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-mint-deep">
                {featuredLecture.progress}% complete
              </span>
            </div>

            {/* Video Still */}
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-lavender-deep">
              <img
                src="/images/lecture-still.png"
                alt="University professor explaining neural network diagrams and backpropagation on a whiteboard in a sunlit lecture hall"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-ink/10"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-card">
                  <Play className="ml-0.5 h-5 w-5 fill-foreground" />
                </span>
              </div>
            </div>

            {/* Chapters List */}
            <div className="flex flex-col gap-1.5" aria-hidden="true">
              {DASHBOARD_CHAPTERS.map((chapter) => {
                const isSelected = selectedChapterId === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setSelectedChapterId(chapter.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                      isSelected
                        ? "border-primary/60 bg-lavender text-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {chapter.status === "done" ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-deep" />
                      ) : isSelected ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                        </span>
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                      )}
                      <span
                        className={cn(
                          "truncate",
                          isSelected ? "font-semibold" : "font-medium"
                        )}
                      >
                        {chapter.title}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-[11px]",
                        isSelected
                          ? "font-medium text-sky-deep"
                          : "text-muted-foreground"
                      )}
                    >
                      {isSelected && chapter.status !== "done"
                        ? "Playing now"
                        : chapter.duration}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Insights Column */}
          <div className="flex flex-col gap-3" aria-hidden="true">
            {/* AI Notes Card */}
            <div className="rounded-2xl border border-border bg-sky p-3.5 text-foreground">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-deep">
                <BookOpen className="h-3.5 w-3.5" />
                <span>AI notes · Ch. {selectedChapterId}</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-foreground">
                The{" "}
                <span className="rounded bg-lavender-deep px-1.5 py-0.5 font-semibold text-sky-deep">
                  chain rule
                </span>{" "}
                multiplies local derivatives backward from the loss to each weight.
              </p>
              <ul className="mt-2 flex flex-col gap-1.5 text-[11px] text-muted-foreground">
                <li className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-deep" />
                  <span>Forward pass caches layer activations.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-deep" />
                  <span>Backward pass reuses partial gradients.</span>
                </li>
              </ul>
            </div>

            {/* Quick Check Card */}
            <div className="rounded-2xl border border-border bg-card p-3.5 text-foreground">
              <p className="text-[11px] font-semibold text-muted-foreground">
                Quick check
              </p>
              <p className="mt-1 text-xs font-semibold text-foreground">
                What does backprop compute?
              </p>
              <div className="mt-2.5 flex flex-col gap-1.5">
                {QUIZ_OPTIONS.map((option) => {
                  const chosen = selectedAnswer === option.id;
                  const showCorrect = chosen && option.correct;
                  const showWrong = chosen && !option.correct;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => setSelectedAnswer(option.id)}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors",
                        showCorrect
                          ? "border-mint-deep/30 bg-mint text-mint-deep"
                          : showWrong
                          ? "border-peach-deep/30 bg-peach text-peach-deep"
                          : "border-border bg-muted text-foreground hover:bg-lavender-deep"
                      )}
                    >
                      <span className="truncate">{option.label}</span>
                      {showCorrect && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weekly Study Chart */}
            <div className="rounded-2xl border border-border bg-muted p-3.5 text-foreground">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-foreground">This week</span>
                <span className="font-medium text-muted-foreground">
                  {featuredLecture.weeklyStudyTime} studied
                </span>
              </div>
              <div className="mt-3 flex h-14 items-end gap-1.5">
                {WEEKLY_STUDY_BARS.map((bar, index) => (
                  <div
                    key={`${bar.day}-${index}`}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <motion.div
                      initial={shouldReduceMotion ? false : { height: 0 }}
                      whileInView={{
                        height: `${Math.round((bar.minutes / 64) * 100)}%`,
                      }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.65,
                        delay: 0.06 * index,
                        ease: EASE_CALM,
                      }}
                      className={cn(
                        "w-full rounded-t-md",
                        bar.minutes >= 56 ? "bg-sky-deep" : "bg-primary/75"
                      )}
                    />
                    <span className="text-[9px] font-medium text-muted-foreground">
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
