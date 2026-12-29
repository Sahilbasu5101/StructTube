import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "../ui/button";
import { CARD_SPRING, Reveal, SectionTransition } from "./reveal";

interface FinalCtaProps {
  onGetStarted: () => void;
}

export function FinalCta({ onGetStarted }: FinalCtaProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionTransition
      labelledBy="final-cta-heading"
      className="px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { y: -4 }}
            transition={CARD_SPRING}
            className="surface-card flex flex-col items-center px-6 py-14 text-center sm:px-12 sm:py-20"
          >
            <h2
              id="final-cta-heading"
              className="max-w-2xl font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.06]"
            >
              Your Next Lecture Deserves to Be Completed.
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Stop leaving lectures halfway. Build a smarter and more consistent
              learning routine.
            </p>
            <div className="mt-8">
              <Button size="lg" onClick={onGetStarted}>
                Start Your Learning Journey
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free to start · No credit card required
            </p>
          </motion.div>
        </Reveal>
      </div>
    </SectionTransition>
  );
}
