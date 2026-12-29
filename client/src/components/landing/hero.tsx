import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "../ui/button";
import { DashboardPreview } from "./dashboard-preview";
import { EASE_CALM } from "./reveal";
import type { LandingData } from "../../types/landing";

interface HeroProps {
  featuredLecture: LandingData["featuredLecture"];
  onGetStarted: () => void;
}

export function Hero({ featuredLecture, onGetStarted }: HeroProps) {
  const shouldReduceMotion = useReducedMotion();

  const stageProps = (delay: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.72, delay, ease: EASE_CALM },
        };

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip px-4 pt-12 pb-20 sm:px-6 sm:pt-16 lg:pt-20 lg:pb-24"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
        <motion.h1
          id="hero-heading"
          {...stageProps(0.05)}
          className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl lg:leading-[1.03]"
        >
          Stop Watching Lectures.
          <br />
          Start Completing Them.
        </motion.h1>

        <motion.p
          {...stageProps(0.16)}
          className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg"
        >
          Turn long YouTube lectures into structured learning experiences with
          AI-powered notes, smart chapters, personalized quizzes, and progress
          tracking.
        </motion.p>

        <motion.div
          {...stageProps(0.26)}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Button size="lg" onClick={onGetStarted}>
            Start Learning for Free
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <a
            href="#features"
            className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-[15px] font-medium text-foreground shadow-[0_1px_2px_rgb(52_22_94/0.06),0_8px_18px_-10px_rgb(52_22_94/0.2)] transition-all duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Explore Features
          </a>
        </motion.div>

        <motion.p
          {...stageProps(0.34)}
          className="mt-4 text-sm text-muted-foreground"
        >
          Your entire learning journey, organized in one place.
        </motion.p>

        <motion.div
          {...(shouldReduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 28, scale: 0.985 },
                animate: { opacity: 1, y: 0, scale: 1 },
                transition: { duration: 0.85, delay: 0.42, ease: EASE_CALM },
              })}
          className="mt-12 w-full"
        >
          <DashboardPreview featuredLecture={featuredLecture} />
        </motion.div>
      </div>
    </section>
  );
}
