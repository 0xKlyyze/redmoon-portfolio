import type { MouseEventHandler } from "react";

export interface AsteroidTagViewProps {
  name: string;
  logo: string;
  isHovered?: boolean;
  isSelected?: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
  onMouseEnter?: MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: MouseEventHandler<HTMLDivElement>;
  className?: string;
}

/**
 * Architectural 3D asteroid label visual tag.
 * Bare product mark (zero square tinted box), crisp Space Grotesk name,
 * and bottom-right lunar occultation hover transition.
 * Shared verbatim between AsteroidLabel (3D scene) and /design-system showcase.
 */
export function AsteroidTagView({
  name,
  logo,
  isHovered = false,
  isSelected = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = "",
}: AsteroidTagViewProps) {
  return (
    <div
      aria-hidden={isSelected}
      data-hovered={isHovered ? "true" : "false"}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`rm-asteroid-tag ${className}`}
      style={{
        cursor: isSelected ? "default" : "pointer",
        pointerEvents: isSelected ? "none" : "auto",
        transformOrigin: "bottom center",
        transform: isSelected
          ? "scale(0.92)"
          : isHovered
            ? "translateY(-2px) scale(1.03)"
            : "scale(1)",
        opacity: isSelected ? 0 : isHovered ? 1 : 0.9,
      }}
    >
      <img
        src={logo}
        alt={name}
        width={16}
        height={16}
        className="w-4 h-4 object-contain shrink-0"
      />
      <span className="font-display text-[13px] font-medium tracking-[-0.01em] leading-none">
        {name}
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-3 h-3 shrink-0 transition-transform duration-300"
        style={{
          opacity: isHovered ? 1 : 0.4,
          transform: isHovered ? "translateX(1px)" : "translateX(0)",
          color: isHovered ? "#E4191C" : "currentColor",
        }}
      >
        <path d="M2.5 6h7M6.5 3l3 3-3 3" />
      </svg>
    </div>
  );
}
