import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "../../lib/utils";

export const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export const CARD_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 20,
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.7, delay, ease: EASE_CALM }}
    >
      {children}
    </motion.div>
  );
}

interface SectionTransitionProps {
  children: React.ReactNode;
  id?: string;
  labelledBy?: string;
  className?: string;
}

export function SectionTransition({
  children,
  id,
  labelledBy,
  className,
}: SectionTransitionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("scroll-mt-28", className)}
      initial={shouldReduceMotion ? false : { opacity: 0.01, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, ease: EASE_CALM }}
    >
      {children}
    </motion.section>
  );
}
