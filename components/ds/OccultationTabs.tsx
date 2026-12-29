"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import { CRESCENT_UNIT_PATH } from "./BrandMark";

export interface OccultationTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  accentColor?: string;
}

export interface OccultationTabsProps<T extends string = string> {
  items: readonly OccultationTabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  layoutId: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Occultation switcher for tabs and product selection.
 * Active state uses a crisp high-contrast lunar-alabaster eclipse pill animated via layoutId;
 * inactive tabs reveal a subtle bottom-right crescent hover sweep. Zero pulsing dots or glow.
 */
export function OccultationTabs<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  size = "md",
  fullWidth = false,
  ariaLabel,
  className = "",
}: OccultationTabsProps<T>) {
  const pad = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs md:text-[13px]";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 rounded-lg border border-rm-border bg-rm-surface p-1 ${
        fullWidth ? "flex w-full" : ""
      } ${className}`.trim()}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`group relative ${
              fullWidth ? "flex-1" : ""
            } inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-md font-display font-medium tracking-[-0.01em] transition-colors duration-200 ${pad} ${
              active ? "text-rm-canvas" : "text-rm-ink-secondary hover:text-rm-ink"
            }`}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-md bg-rm-ink"
                aria-hidden="true"
              />
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-md bg-rm-hover opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
            )}

            {item.icon && <span className="relative z-10 flex items-center">{item.icon}</span>}
            <span className="relative z-10 whitespace-nowrap">{item.label}</span>

            {/* Subtle lower-right eclipse accent cue on active item */}
            {active && (
              <svg
                aria-hidden="true"
                width="8"
                height="8"
                viewBox="0 0 100 100"
                className="relative z-10 shrink-0"
              >
                <path
                  d={CRESCENT_UNIT_PATH}
                  fill={item.accentColor ?? "#E4191C"}
                />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface AsteroidTagViewProps {
  name: string;
  logo?: string;
  color: string;
  isHovered: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
}

/**
 * Shared visual markup for 3D Asteroid hover tags (used by AsteroidLabel.tsx and /design-system).
 * Bare logo (no square tinted box), crisp display typography, and lower-right occultation sweep.
 */
export function AsteroidTagView({
  name,
  logo,
  color,
  isHovered,
  isSelected = false,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: AsteroidTagViewProps) {
  const tagStyle = {
    "--tag-accent": color,
    cursor: isSelected ? "default" : "pointer",
    pointerEvents: isSelected ? "none" : "auto",
    transformOrigin: "bottom center",
    transform: isSelected ? "scale(0.92)" : isHovered ? "scale(1.04)" : "scale(1)",
    opacity: isSelected ? 0 : isHovered ? 1 : 0.88,
  } as CSSProperties;

  return (
    <div
      role={isSelected ? undefined : "button"}
      tabIndex={isSelected ? -1 : 0}
      aria-hidden={isSelected}
      aria-label={isSelected ? undefined : `Inspect ${name}`}
      data-hovered={isHovered ? "true" : "false"}
      onClick={(e) => {
        if (isSelected) return;
        e.stopPropagation();
        onHoverEnd?.();
        onSelect?.();
      }}
      onKeyDown={(e) => {
        if (isSelected) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onHoverEnd?.();
          onSelect?.();
        }
      }}
      onMouseEnter={isSelected ? undefined : onHoverStart}
      onMouseLeave={isSelected ? undefined : onHoverEnd}
      className="rm-asteroid-tag"
      style={tagStyle}
    >
      {logo && (
        <img
          src={logo}
          alt=""
          width={18}
          height={18}
          className="h-[18px] w-[18px] shrink-0 object-contain"
        />
      )}

      <span className="font-display text-[13px] font-semibold tracking-[-0.01em] text-rm-ink">
        {name}
      </span>

      {/* Micro crescent indicator that sharpens into the product's hue on hover */}
      <svg
        aria-hidden="true"
        width="10"
        height="10"
        viewBox="0 0 100 100"
        className="shrink-0 transition-opacity duration-200"
        style={{ opacity: isHovered ? 1 : 0.55 }}
      >
        <path d={CRESCENT_UNIT_PATH} fill={color} />
      </svg>

      {/* Bottom-right micro corner chamfer echoing the occultation origin */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle at 100% 100%, ${color} 0%, ${color} 55%, transparent 60%)`,
          opacity: isHovered ? 1 : 0.45,
        }}
      />
    </div>
  );
}
