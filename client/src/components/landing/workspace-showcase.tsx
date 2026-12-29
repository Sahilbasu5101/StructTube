import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Check,
  HelpCircle,
  Lock,
  Pause,
  Play,
  RotateCw,
  Volume2,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal, SectionTransition } from "./reveal";
import { TRANSCRIPT_LINES } from "../../data/landingData";
import { cn } from "../../lib/utils";

const SPEEDS = ["1×", "1.25×", "1.5×", "2×"];

export function WorkspaceShowcase() {
  const [speedIndex, setSpeedIndex] = useState(2);
  const [activeLineIndex, setActiveLineIndex] = useState(1);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [quizPicked, setQuizPicked] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const cycleSpeed = () => {
    setSpeedIndex((prev) => (prev + 1) % SPEEDS.length);
  };

  return (
    <SectionTransition
      id="workspace"
      labelledBy="workspace-heading"
      className="px-4 py-20 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="workspace-heading"
          title="One Workspace. Everything Synced to the Video."
          description="Video, transcript, notes, flashcards, and quizzes stay locked to the exact timestamp."
        />

        <Reveal delay={0.12} className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-shadow duration-300 hover:shadow-card-hover">
            {/* Top window bar */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between gap-3 border-b border-border bg-muted px-4 py-3 sm:px-5"
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-peach-deep/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-mint-deep/60" />
              </div>

              <div className="flex min-w-0 items-center gap-1.5 truncate rounded-full border border-border bg-card px-3.5 py-1 text-[11px] font-medium text-muted-foreground">
                <Lock className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  app.structtube.study/workspace/backpropagation-step-by-step
                </span>
              </div>

              <span className="hidden shrink-0 rounded-full bg-lavender-deep px-3 py-1 text-[11px] font-semibold text-sky-deep sm:inline-flex">
                Chapter 3 of 12
              </span>
            </div>

            {/* Main Workspace Split */}
            <div className="grid grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
              {/* Left: Video Player + Synced Transcript */}
              <div className="flex min-w-0 flex-col gap-4">
                <div className="relative overflow-hidden rounded-2xl border border-border bg-ink">
                  <img
                    src="/images/lecture-still.png"
                    alt="Lecture player displaying a professor teaching neural network backpropagation at the whiteboard"
                    className="aspect-[16/9] w-full object-cover opacity-95"
                  />

                  {/* Center play toggle */}
                  <button
                    type="button"
                    aria-hidden="true"
                    tabIndex={-1}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="absolute inset-0 flex cursor-pointer items-center justify-center bg-ink/10 transition-colors hover:bg-ink/20"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-card">
                      {isPlaying ? (
                        <Pause className="h-5 w-5 fill-foreground" />
                      ) : (
                        <Play className="ml-0.5 h-5 w-5 fill-foreground" />
                      )}
                    </span>
                  </button>

                  {/* Scrubber overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-ink/85 via-ink/50 to-transparent px-4 pt-8 pb-3 text-card"
                  >
                    {/* Chapter marker scrubber track */}
                    <div className="relative h-1.5 w-full rounded-full bg-card/30">
                      <div className="h-full w-[32%] rounded-full bg-primary" />
                      {[16, 32, 51, 69, 85].map((marker) => (
                        <span
                          key={marker}
                          style={{ left: `${marker}%` }}
                          className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-card/85"
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <div className="flex items-center gap-2.5">
                        <span>47:32 / 4:52:10</span>
                        <Volume2 className="h-3.5 w-3.5 opacity-90" />
                      </div>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={cycleSpeed}
                        className="cursor-pointer rounded-full bg-card/20 px-2.5 py-0.5 font-semibold text-card backdrop-blur-sm transition-colors hover:bg-card/30"
                      >
                        {SPEEDS[speedIndex]}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chapter label + Synced transcript */}
                <div
                  aria-hidden="true"
                  className="flex flex-col gap-2.5 rounded-2xl border border-border bg-muted p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-sky px-2.5 py-1 text-[11px] font-semibold text-sky-deep">
                      Ch. 3 · Backpropagation
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Synced transcript
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {TRANSCRIPT_LINES.map((line, index) => {
                      const active = activeLineIndex === index;
                      return (
                        <button
                          key={line.time}
                          type="button"
                          tabIndex={-1}
                          onClick={() => setActiveLineIndex(index)}
                          className={cn(
                            "flex items-start gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors",
                            active
                              ? "border border-primary/40 bg-card font-medium text-foreground shadow-[0_6px_16px_-12px_rgb(52_22_94/0.25)]"
                              : "border border-transparent text-muted-foreground hover:bg-card/60"
                          )}
                        >
                          <span
                            className={cn(
                              "shrink-0 font-mono text-[11px] font-semibold",
                              active ? "text-sky-deep" : "text-muted-foreground"
                            )}
                          >
                            {line.time}
                          </span>
                          <span className="leading-relaxed">{line.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Notes + Flashcard + Quiz */}
              <div aria-hidden="true" className="flex flex-col gap-3.5">
                {/* Key steps notes card */}
                <div className="rounded-2xl border border-border bg-muted p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <BookOpen className="h-3.5 w-3.5 text-sky-deep" />
                    <span>Key steps</span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>Run the forward pass and cache activations.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>Apply the chain rule backward layer by layer.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>Update weights opposite to each gradient.</span>
                    </li>
                  </ul>
                </div>

                {/* Flashcard */}
                <motion.button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setCardFlipped((prev) => !prev)}
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  className="flex cursor-pointer flex-col gap-2 rounded-2xl border border-border bg-peach p-4 text-left transition-colors"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-peach-deep">
                    <span>Flashcard · Ch. 3</span>
                    <span className="inline-flex items-center gap-1">
                      <RotateCw className="h-3 w-3" />
                      {cardFlipped ? "Answer" : "Tap to flip"}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed font-medium text-foreground">
                    {cardFlipped
                      ? "By reusing upstream partial derivatives from later layers instead of recomputing paths from scratch."
                      : "Why does backpropagation avoid redundant gradient computation?"}
                  </p>
                </motion.button>

                {/* Quick quiz card */}
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-deep">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Quick check</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-foreground">
                    Which calculus rule drives gradient flow backward?
                  </p>
                  <div className="mt-3 flex flex-col gap-1.5">
                    {[
                      { label: "The chain rule of partial derivatives", correct: true },
                      { label: "Simpson's rule for numeric areas", correct: false },
                    ].map((opt, idx) => {
                      const selected = quizPicked === idx;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          tabIndex={-1}
                          onClick={() => setQuizPicked(idx)}
                          className={cn(
                            "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11px] font-medium transition-colors",
                            selected && opt.correct
                              ? "border-mint-deep/30 bg-mint text-mint-deep"
                              : selected && !opt.correct
                              ? "border-peach-deep/30 bg-peach text-peach-deep"
                              : "border-border bg-muted text-foreground hover:bg-lavender-deep"
                          )}
                        >
                          <span>{opt.label}</span>
                          {selected && opt.correct && (
                            <Check className="h-3.5 w-3.5 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionTransition>
  );
}
