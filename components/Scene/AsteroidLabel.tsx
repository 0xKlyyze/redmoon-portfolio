"use client";

import { Html } from "@react-three/drei";

interface AsteroidLabelProps {
  name: string;
  logo: string;
  color: string;
  size: number;
  isHovered: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

/**
 * Spatial label floating beside each orbiting asteroid.
 * Matte obsidian micro-tag with diagonal brand slash — zero neon glow, zero square icon box.
 */
export default function AsteroidLabel({
  name,
  logo,
  color,
  size,
  isHovered,
  isSelected,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: AsteroidLabelProps) {
  const emphasized = isHovered || isSelected;

  return (
    <Html
      position={[-size * 4.5, 0, 0]}
      center
      style={{
        pointerEvents: "auto",
        userSelect: "none",
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        className="rm-focus flex items-center gap-2 whitespace-nowrap px-2.5 py-1.5 rounded-sm bg-surface/90 backdrop-blur-md transition-all duration-240 ease-optical"
        style={{
          border: `1px solid ${emphasized ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.12)"}`,
          transform: emphasized ? "scale(1.03)" : "scale(1)",
          opacity: isSelected ? 1 : isHovered ? 0.98 : 0.84,
        }}
      >
        <span
          aria-hidden="true"
          className="inline-block w-[2px] h-2.5 rounded-[1px] shrink-0"
          style={{
            backgroundColor: color,
            transform: "skewX(-18deg)",
          }}
        />
        {logo && (
          <img
            src={logo}
            alt=""
            className="w-3.5 h-3.5 object-contain rounded-[2px] shrink-0"
          />
        )}
        <span className="font-sans text-[12.5px] font-medium tracking-[-0.01em] text-ink">
          {name}
        </span>
      </button>
    </Html>
  );
}
