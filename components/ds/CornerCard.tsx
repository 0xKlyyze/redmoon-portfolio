import type { CSSProperties, ReactNode } from "react";

export interface CornerCardProps {
  as?: "div" | "article" | "section";
  interactive?: boolean;
  highlighted?: boolean;
  accentColor?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Disciplined architectural card with subtle bottom-right lunar occultation corner geometry,
 * directly echoing the bottom-right origin of primary and secondary CTA hover transitions.
 * Use selectively where a card genuinely earns its presence — never nest cards inside cards.
 */
export function CornerCard({
  as: Tag = "div",
  interactive = false,
  highlighted = false,
  accentColor,
  className = "",
  style,
  children,
}: CornerCardProps) {
  const accent = accentColor ?? "var(--rm-crimson)";
  const cardClasses = [
    "group rm-corner-card",
    interactive ? "rm-corner-card-interactive" : "",
    highlighted ? "border-rm-crimson/70 bg-[#121013]" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag
      className={cardClasses}
      style={
        highlighted && accentColor
          ? { borderColor: `${accentColor}80`, ...style }
          : style
      }
    >
      {children}

      {/* Bottom-right occultation corner detail — quiet at rest, crisp on hover/highlight */}
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        fill="none"
        className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 transition-opacity duration-300"
      >
        <path
          d="M 28 11 A 17 17 0 0 0 11 28"
          stroke={highlighted ? accent : "currentColor"}
          strokeWidth="1.25"
          className={
            highlighted
              ? "opacity-90"
              : "text-rm-border-strong opacity-60 transition-colors duration-300 group-hover:opacity-100"
          }
        />
        <path
          d="M 28 19 A 9 9 0 0 0 19 28 L 28 28 Z"
          fill={accent}
          className={
            highlighted
              ? "opacity-85"
              : "opacity-25 transition-opacity duration-300 group-hover:opacity-90"
          }
        />
      </svg>
    </Tag>
  );
}
