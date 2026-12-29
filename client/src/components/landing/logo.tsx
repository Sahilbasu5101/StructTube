import { cn } from "../../lib/utils";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgb(168_85_247/0.7)]"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="2.2"
            y="3"
            width="11.6"
            height="2.1"
            rx="1.05"
            fill="currentColor"
          />
          <rect
            x="2.2"
            y="6.95"
            width="8.8"
            height="2.1"
            rx="1.05"
            fill="currentColor"
          />
          <rect
            x="2.2"
            y="10.9"
            width="6.2"
            height="2.1"
            rx="1.05"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="font-display text-[17px] font-semibold tracking-tight text-foreground">
        StructTube
      </span>
    </span>
  );
}
