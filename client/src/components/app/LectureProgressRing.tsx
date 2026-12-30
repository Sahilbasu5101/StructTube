import { motion, useReducedMotion } from "framer-motion";
import type { LectureProgressStats } from "../../types/app";

interface LectureProgressRingProps {
  stats: LectureProgressStats;
}

export function LectureProgressRing({ stats }: LectureProgressRingProps) {
  const shouldReduceMotion = useReducedMotion();

  const radius = 58;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const target = Math.max(stats.totalTarget, 1);

  const segments = [
    {
      label: "Short",
      done: stats.short.done,
      total: stats.short.total,
      strokeColor: "var(--mint-deep)",
      barClass: "bg-mint-deep",
      badgeClass: "bg-mint text-mint-deep",
    },
    {
      label: "Medium",
      done: stats.medium.done,
      total: stats.medium.total,
      strokeColor: "var(--sky-deep)",
      barClass: "bg-sky-deep",
      badgeClass: "bg-sky text-sky-deep",
    },
    {
      label: "Long",
      done: stats.long.done,
      total: stats.long.total,
      strokeColor: "var(--peach-deep)",
      barClass: "bg-peach-deep",
      badgeClass: "bg-peach text-peach-deep",
    },
  ];

  // Precompute cumulative dash offsets so each arc starts where the previous ends
  let cumulativeRatio = 0;
  const arcData = segments.map((seg) => {
    const ratio = seg.done / target;
    const dashLength = Math.max(ratio * circumference - 3, 0);
    const startOffset = -(cumulativeRatio * circumference);
    cumulativeRatio += ratio;
    return {
      ...seg,
      dashLength,
      startOffset,
    };
  });

  const overallPercent = Math.round((stats.totalCompleted / target) * 100);

  return (
    <section className="surface-card flex flex-col justify-between gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">
            Lecture Progress
          </h2>
          <p className="text-xs text-muted-foreground">
            Grouped by lecture length
          </p>
        </div>
        <span className="rounded-full bg-lavender-deep px-2.5 py-1 text-xs font-semibold text-sky-deep">
          {overallPercent}%
        </span>
      </div>

      {/* SVG Donut Ring */}
      <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg
            viewBox="0 0 144 144"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`${stats.totalCompleted} of ${stats.totalTarget} lectures completed`}
          >
            {/* Background Track */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="var(--lavender-deep)"
              strokeWidth={strokeWidth}
            />

            {/* Segmented Arcs */}
            {arcData.map((arc, idx) => (
              <motion.circle
                key={arc.label}
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke={arc.strokeColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={`${arc.dashLength} ${circumference}`}
                strokeDashoffset={arc.startOffset}
                initial={
                  shouldReduceMotion
                    ? false
                    : { strokeDasharray: `0 ${circumference}` }
                }
                animate={{
                  strokeDasharray: `${arc.dashLength} ${circumference}`,
                }}
                transition={{
                  duration: 0.7,
                  delay: idx * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            ))}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-2xl font-semibold text-foreground">
              {stats.totalCompleted}
              <span className="text-base font-medium text-muted-foreground">
                /{stats.totalTarget}
              </span>
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Completed
            </span>
          </div>
        </div>

        {/* Breakdown Bars */}
        <div className="flex w-full flex-1 flex-col gap-3">
          {segments.map((seg) => {
            const pct = Math.round((seg.done / Math.max(seg.total, 1)) * 100);
            return (
              <div key={seg.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${seg.badgeClass}`}
                  >
                    {seg.label}
                  </span>
                  <span className="font-mono font-semibold text-foreground">
                    {seg.done}/{seg.total}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-lavender-deep">
                  <motion.div
                    initial={shouldReduceMotion ? false : { width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${seg.barClass}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
