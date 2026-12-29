import { motion, useReducedMotion } from "framer-motion";
import { Brain, Clock, Shuffle } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { CARD_SPRING, Reveal, SectionTransition } from "./reveal";

const PROBLEMS = [
  {
    title: "Hours with no finish line",
    description:
      "You open a five-hour lecture and lose track after minute forty, with no clear milestones to return to tomorrow.",
    icon: Clock,
    chipClass: "bg-peach text-peach-deep",
  },
  {
    title: "Scrubbing to find one topic",
    description:
      "You drag the timeline back and forth hunting for the same explanation every time you sit down to revise.",
    icon: Shuffle,
    chipClass: "bg-sky text-sky-deep",
  },
  {
    title: "Forgotten by next week",
    description:
      "Without notes, active recall, or spaced check-ins, most of what you watched fades a few days later.",
    icon: Brain,
    chipClass: "bg-lavender-deep text-sky-deep",
  },
];

export function Problems() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionTransition
      labelledBy="problems-heading"
      className="px-4 py-20 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="problems-heading"
          title="Started a 5-Hour Lecture. Never Finished It?"
          description="YouTube is the world's biggest classroom, but it was never designed for learning."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROBLEMS.map((problem, index) => {
            const Icon = problem.icon;
            return (
              <Reveal key={problem.title} delay={index * 0.08}>
                <motion.article
                  whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                  transition={CARD_SPRING}
                  className="surface-card flex h-full flex-col gap-4 p-7"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${problem.chipClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    {problem.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {problem.description}
                  </p>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SectionTransition>
  );
}
