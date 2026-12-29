import { cn } from "../../lib/utils";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  id: string;
  title: string;
  description: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({
  id,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-3",
        align === "center" ? "mx-auto max-w-2xl text-center items-center" : "items-start text-left",
        className
      )}
    >
      <h2
        id={id}
        className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.08]"
      >
        {title}
      </h2>
      <p className="max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
    </Reveal>
  );
}
