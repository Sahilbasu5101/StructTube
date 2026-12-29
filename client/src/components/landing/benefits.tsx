import { motion, useReducedMotion } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
} from "lucide-react";
import { CARD_SPRING, EASE_CALM, Reveal, SectionTransition } from "./reveal";

const BENEFITS = [
  {
    title: "Clear goals for every session",
    description:
      "Open a lecture and immediately know which chapter you are finishing today.",
    icon: Target,
  },
  {
    title: "Study in focused blocks",
    description:
      "Short chapters turn a marathon video into calm, doable 20-minute wins.",
    icon: Clock,
  },
  {
    title: "Remember what you watch",
    description:
      "Flashcards and spaced review keep key formulas sharp weeks after watching.",
    icon: Brain,
  },
  {
    title: "See your progress grow",
    description:
      "Completed chapters and streaks make steady study habits visible.",
    icon: TrendingUp,
  },
];

export function Benefits() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionTransition
      id="benefits"
      labelledBy="benefits-heading"
      className="px-4 py-20 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-border bg-lavender-deep p-7 shadow-card sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            {/* Left column */}
            <Reveal className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h2
                  id="benefits-heading"
                  className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.08]"
                >
                  Make Every Study Session Count
                </h2>
                <p className="max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                  StructTube is built around the habits that actually finish
                  lectures, not just open them.
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-1">
                {BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={benefit.title} className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-sky-deep shadow-[0_6px_14px_-8px_rgb(52_22_94/0.25)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <h3 className="font-display text-[17px] font-semibold text-foreground">
                          {benefit.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* Right session summary card */}
            <Reveal delay={0.12}>
              <motion.div
                aria-hidden="true"
                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                transition={CARD_SPRING}
                className="surface-card flex flex-col gap-4 p-6 sm:p-7"
              >
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Session summary
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-foreground">
                    Nice work, Priya.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5 rounded-2xl bg-mint px-4 py-3 text-sm font-medium text-mint-deep">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Reviewed 16 flashcards</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-2xl bg-mint px-4 py-3 text-sm font-medium text-mint-deep">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Scored 9/10 on the chapter quiz</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-muted p-4">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-display font-semibold text-foreground">
                      Deep Learning Fundamentals
                    </span>
                    <span className="font-semibold text-sky-deep">42%</span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-lavender-deep">
                    <motion.div
                      initial={shouldReduceMotion ? false : { width: 0 }}
                      whileInView={{ width: "42%" }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.9, delay: 0.25, ease: EASE_CALM }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-muted-foreground">
                    Up next: Gradient descent variants · 24 min
                  </p>
                </div>
              </motion.div>
            </Reveal>
          </div>
        </div>
      </div>
    </SectionTransition>
  );
}
