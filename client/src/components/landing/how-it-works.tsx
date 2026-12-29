import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, Loader2 } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { CARD_SPRING, EASE_CALM, Reveal, SectionTransition } from "./reveal";
import { submitLecturePreview } from "../../lib/api";

export function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();
  const [urlInput, setUrlInput] = useState("youtube.com/watch?v=ErnWZxJovaM");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await submitLecturePreview(urlInput);
      setStatusMessage(
        `${result.lecture.chaptersCount} chapters ready (${result.lecture.estimatedDuration}).`
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Paste a valid YouTube link to preview."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionTransition
      id="how-it-works"
      labelledBy="how-it-works-heading"
      className="px-4 py-20 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="how-it-works-heading"
          title="Three Steps. One Complete Learning Experience."
          description="From a raw YouTube link to a course you can actually finish, in minutes."
        />

        <div className="relative mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[84px] right-[16%] left-[16%] hidden h-[2px] border-t-2 border-dashed border-primary/45 lg:block"
          />

          {/* Step 1: Paste Your Lecture */}
          <Reveal delay={0}>
            <motion.article
              whileHover={shouldReduceMotion ? undefined : { y: -6 }}
              transition={CARD_SPRING}
              className="surface-card relative z-10 flex h-full flex-col gap-5 p-6"
            >
              <div className="flex min-h-[118px] flex-col justify-center rounded-2xl border border-border bg-muted p-4">
                <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                  <label htmlFor="yt-preview-input" className="sr-only">
                    YouTube lecture URL
                  </label>
                  <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card p-1.5 pl-2.5">
                    <input
                      id="yt-preview-input"
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="youtube.com/watch?v=..."
                      className="min-w-0 flex-1 bg-transparent text-[11px] font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:brightness-95 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          Go
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                  {statusMessage && (
                    <p className="text-[11px] font-medium text-mint-deep">
                      {statusMessage}
                    </p>
                  )}
                  {errorMessage && (
                    <p className="text-[11px] font-medium text-peach-deep">
                      {errorMessage}
                    </p>
                  )}
                </form>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Paste Your Lecture
                </h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  Drop in any YouTube lecture URL and StructTube pulls the full
                  transcript and timeline automatically.
                </p>
              </div>
            </motion.article>
          </Reveal>

          {/* Step 2: Let AI Organize It */}
          <Reveal delay={0.08}>
            <motion.article
              whileHover={shouldReduceMotion ? undefined : { y: -6 }}
              transition={CARD_SPRING}
              className="surface-card relative z-10 flex h-full flex-col gap-5 p-6"
            >
              <div
                aria-hidden="true"
                className="flex min-h-[118px] flex-col justify-center gap-2 rounded-2xl border border-border bg-muted p-4"
              >
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-sky-deep" />
                  <span className="truncate">Ch. 1 · Why neural networks work</span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-sky px-3 py-2 text-xs font-medium text-sky-deep">
                  <span className="truncate">Ch. 2 · Backpropagation notes</span>
                  <span className="text-[10px] font-semibold">Ready</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-mint-deep" />
                  <span className="truncate">5 quiz checks generated</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Let AI Organize It
                </h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  Chapters, structured summaries, flashcards, and quick checks
                  are built cleanly in the background.
                </p>
              </div>
            </motion.article>
          </Reveal>

          {/* Step 3: Learn, Track & Revise */}
          <Reveal delay={0.16}>
            <motion.article
              whileHover={shouldReduceMotion ? undefined : { y: -6 }}
              transition={CARD_SPRING}
              className="surface-card relative z-10 flex h-full flex-col gap-5 p-6"
            >
              <div
                aria-hidden="true"
                className="flex min-h-[118px] flex-col justify-center gap-3 rounded-2xl border border-border bg-muted p-4"
              >
                <div className="rounded-xl border border-border bg-card p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">Lecture progress</span>
                    <span className="text-mint-deep">68%</span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-lavender-deep">
                    <motion.div
                      initial={shouldReduceMotion ? false : { width: 0 }}
                      whileInView={{ width: "68%" }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.9, delay: 0.25, ease: EASE_CALM }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    8 of 12 chapters completed
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Learn, Track & Revise
                </h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  Work through each chapter at your pace, save key takeaways,
                  and come back to review right on time.
                </p>
              </div>
            </motion.article>
          </Reveal>
        </div>
      </div>
    </SectionTransition>
  );
}
