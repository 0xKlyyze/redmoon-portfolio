import type { ReactNode } from "react";

export interface CornerCardProps {
  children: ReactNode;
  className?: string;
  accent?: "vermilion" | "neutral";
  as?: "div" | "article" | "section";
}

/**
 * Selective callout card with a precision bottom-right lunar occultation
 * corner detail aligned with the bottom-right CTA hover origin.
 * Never nest CornerCards inside one another.
 */
export function CornerCard({
  children,
  className = "",
  accent = "vermilion",
  as: Tag = "div",
}: CornerCardProps) {
  return (
    <Tag
      className={`group/card rm-corner-card rounded-xl overflow-hidden ${className}`.trim()}
    >
      {children}
      {/* Bottom-right occultation corner detail */}
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-7 w-7"
      >
        <path
          d="M27.5 8.5A19 19 0 0 1 8.5 27.5"
          className={
            accent === "vermilion"
              ? "stroke-white/[0.11] transition-colors duration-300 ease-instrument group-hover/card:stroke-vermilion"
              : "stroke-white/[0.10] transition-colors duration-300 ease-instrument group-hover/card:stroke-white/35"
          }
          strokeWidth="1.25"
        />
        <path
          d="M27.5 15.5A12 12 0 0 1 15.5 27.5"
          className={
            accent === "vermilion"
              ? "stroke-transparent transition-colors duration-300 ease-instrument group-hover/card:stroke-vermilion/45"
              : "stroke-transparent transition-colors duration-300 ease-instrument group-hover/card:stroke-white/15"
          }
          strokeWidth="1"
        />
      </svg>
    </Tag>
  );
}
