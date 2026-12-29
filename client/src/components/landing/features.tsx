import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpenText,
  HelpCircle,
  Layers,
  MessageSquare,
  Repeat,
  TrendingUp,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { CARD_SPRING, Reveal, SectionTransition } from "./reveal";
import { cn } from "../../lib/utils";

const FEATURES = [
  {
    title: "Smart Chapters",
    description:
      "Every long video breaks into clear, titled lessons you can finish one focused block at a time.",
    icon: Layers,
    cardBg: "bg-card text-foreground",
    chipClass: "bg-lavender text-sky-deep",
    titleClass: "text-foreground",
  },
  {
    title: "AI-Powered Notes",
    description:
      "Clean, structured summaries tied directly to the timestamp where each concept is taught.",
    icon: BookOpenText,
    cardBg: "bg-sky text-foreground",
    chipClass: "bg-card text-sky-deep",
    titleClass: "text-sky-deep",
  },
  {
    title: "Personalized Quizzes",
    description:
      "Short checks generated from each chapter so you confirm what actually stuck before moving on.",
    icon: HelpCircle,
    cardBg: "bg-card text-foreground",
    chipClass: "bg-lavender text-sky-deep",
    titleClass: "text-foreground",
  },
  {
    title: "Progress Tracking",
    description:
      "See every finished chapter, weekly study hours, and exactly what comes up next.",
    icon: TrendingUp,
    cardBg: "bg-mint text-foreground",
    chipClass: "bg-card text-mint-deep",
    titleClass: "text-mint-deep",
  },
  {
    title: "Spaced Revision",
    description:
      "Flashcards resurface right before a formula or definition is likely to slip from memory.",
    icon: Repeat,
    cardBg: "bg-card text-foreground",
    chipClass: "bg-lavender text-sky-deep",
    titleClass: "text-foreground",
  },
  {
    title: "Ask the Lecture",
    description:
      "Ask a question in plain language and jump straight to the exact minute that answers it.",
    icon: MessageSquare,
    cardBg: "bg-peach text-foreground",
    chipClass: "bg-card text-peach-deep",
    titleClass: "text-peach-deep",
  },
];

export function Features() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionTransition
      id="features"
      labelledBy="features-heading"
      className="px-4 py-20 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="features-heading"
          title="Everything You Need to Learn Smarter"
          description="Each lecture becomes a structured workspace with every tool pointed at one goal: finishing."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.07}>
                <motion.article
                  whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                  transition={CARD_SPRING}
                  className={cn(
                    "flex h-full flex-col gap-4 rounded-3xl border border-border p-7 shadow-card transition-shadow duration-300 hover:shadow-card-hover",
                    feature.cardBg
                  )}
                >
                  <div
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-2xl",
                      feature.chipClass
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3
                    className={cn(
                      "font-display text-xl font-semibold",
                      feature.titleClass
                    )}
                  >
                    {feature.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {feature.description}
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
