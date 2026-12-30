import { useMemo, useState } from "react";
import { CalendarDays, Flame } from "lucide-react";
import type { HeatmapDay } from "../../types/app";
import { cn } from "../../lib/utils";

type RangeOption = "year" | "half";

interface StudyHeatmapProps {
  days: HeatmapDay[];
  activeDays: number;
  maxStreak: number;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getCellClass(count: number): string {
  if (count <= 0) return "bg-lavender-deep/70";
  if (count === 1) return "bg-primary/40";
  if (count === 2) return "bg-primary/70";
  if (count === 3) return "bg-sky-deep/80";
  return "bg-sky-deep";
}

function formatReadableDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function StudyHeatmap({
  days,
  activeDays,
  maxStreak,
}: StudyHeatmapProps) {
  const [range, setRange] = useState<RangeOption>("year");
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const visibleDays = useMemo(() => {
    return range === "half" ? days.slice(-182) : days;
  }, [days, range]);

  const totalSessions = useMemo(
    () => visibleDays.reduce((sum, day) => sum + day.count, 0),
    [visibleDays]
  );

  // Align days into Sunday-to-Saturday week columns for a true calendar grid
  const { weeks, monthLabels } = useMemo(() => {
    if (visibleDays.length === 0) {
      return { weeks: [] as (HeatmapDay | null)[][], monthLabels: [] as { label: string; colIndex: number }[] };
    }

    const firstDate = new Date(`${visibleDays[0].date}T00:00:00Z`);
    const leadingBlanks = firstDate.getUTCDay();
    const padded: (HeatmapDay | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...visibleDays,
    ];

    const groupedWeeks: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      groupedWeeks.push(padded.slice(i, i + 7));
    }

    const labels: { label: string; colIndex: number }[] = [];
    let lastMonth = -1;
    groupedWeeks.forEach((week, colIndex) => {
      const firstValid = week.find((d): d is HeatmapDay => d !== null);
      if (!firstValid) return;
      const monthIdx = new Date(`${firstValid.date}T00:00:00Z`).getUTCMonth();
      if (monthIdx !== lastMonth) {
        labels.push({ label: MONTH_NAMES[monthIdx], colIndex });
        lastMonth = monthIdx;
      }
    });

    return { weeks: groupedWeeks, monthLabels: labels };
  }, [visibleDays]);

  return (
    <section className="surface-card flex min-w-0 flex-col justify-between gap-4 p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-display text-lg font-semibold text-foreground">
              {totalSessions} study sessions
            </h2>
            <span className="text-xs text-muted-foreground">
              in the {range === "year" ? "past year" : "past 6 months"}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-sky-deep" />
              Active days:{" "}
              <strong className="font-semibold text-foreground">
                {activeDays}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-peach-deep" />
              Max streak:{" "}
              <strong className="font-semibold text-foreground">
                {maxStreak} days
              </strong>
            </span>
          </div>
        </div>

        <select
          aria-label="Heatmap range"
          value={range}
          onChange={(e) => setRange(e.target.value as RangeOption)}
          className="cursor-pointer rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
        >
          <option value="year">Past 12 months</option>
          <option value="half">Past 6 months</option>
        </select>
      </div>

      {/* Scrollable Heatmap Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-max flex-col gap-1.5">
          {/* Month Labels */}
          <div className="flex gap-[3px] pl-0.5 text-[10px] font-medium text-muted-foreground">
            {weeks.map((_, colIdx) => {
              const hit = monthLabels.find((m) => m.colIndex === colIdx);
              return (
                <div key={colIdx} className="w-[11px] shrink-0 overflow-visible">
                  {hit ? <span className="whitespace-nowrap">{hit.label}</span> : null}
                </div>
              );
            })}
          </div>

          {/* 7-Row Week Columns */}
          <div className="flex gap-[3px]" onMouseLeave={() => setHovered(null)}>
            {weeks.map((week, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, rowIdx) => {
                  const day = week[rowIdx] ?? null;
                  if (!day) {
                    return (
                      <span
                        key={rowIdx}
                        className="h-[11px] w-[11px] rounded-[3px] bg-transparent"
                      />
                    );
                  }
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHovered(day)}
                      onFocus={() => setHovered(day)}
                      aria-label={`${formatReadableDate(day.date)}: ${day.count} sessions`}
                      className={cn(
                        "h-[11px] w-[11px] cursor-pointer rounded-[3px] transition-transform hover:scale-125 focus-visible:outline-1 focus-visible:outline-ring",
                        getCellClass(day.count)
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: Hover Tooltip + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span className="min-h-[16px]">
          {hovered ? (
            <>
              <strong className="font-semibold text-foreground">
                {hovered.count} {hovered.count === 1 ? "session" : "sessions"}
              </strong>{" "}
              on {formatReadableDate(hovered.date)}
            </>
          ) : (
            "Hover any square to inspect daily activity"
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={cn("h-2.5 w-2.5 rounded-[3px]", getCellClass(level))}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
