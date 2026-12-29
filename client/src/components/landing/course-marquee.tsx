interface CourseMarqueeProps {
  courses: string[];
}

export function CourseMarquee({ courses }: CourseMarqueeProps) {
  const repeated = [...courses, ...courses];

  return (
    <div
      aria-label="Example lectures supported by StructTube"
      className="relative w-full overflow-hidden border-y border-border bg-lavender-deep/45 py-4"
    >
      <div className="animate-marquee flex items-center gap-10">
        {repeated.map((course, index) => (
          <div
            key={`${course}-${index}`}
            className="flex shrink-0 items-center gap-3 text-sm font-medium text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-primary"
            />
            <span>{course}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
