import type { HTMLAttributes, ReactNode } from "react";
import { LunarCrescent } from "./BrandMark";

interface SyzygyPlateProps extends HTMLAttributes<HTMLElement> {
  variant?: "surface" | "raised" | "inset";
  accentColor?: string;
  interactive?: boolean;
  eclipseWatermark?: boolean;
  as?: "div" | "article" | "section";
  children: ReactNode;
}

const SURFACE_CLASS = {
  surface: "bg-rm-surface border border-[var(--rm-rule)]",
  raised: "bg-rm-surface-raised border border-[var(--rm-rule-strong)]",
  inset: "bg-rm-surface-inset border border-[var(--rm-rule-subtle)]",
};

/**
 * Single-level architectural card plate with crisp 2px corners, optional
 * solid 2px left spine accent, and whisper-subtle eclipse corner motif.
 */
export function SyzygyPlate({
  variant = "surface",
  accentColor,
  interactive = false,
  eclipseWatermark = false,
  as = "div",
  className = "",
  children,
  ...rest
}: SyzygyPlateProps) {
  const Tag = as;

  return (
    <Tag
      className={`group relative overflow-hidden rounded-[2px] ${SURFACE_CLASS[variant]} ${
        interactive
          ? "transition-colors duration-300 ease-syzygy hover:border-[var(--rm-rule-strong)] hover:bg-rm-surface-raised/60"
          : ""
      } ${className}`}
      {...rest}
    >
      {accentColor && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[2px] transition-all duration-300 ease-syzygy group-hover:w-[3px]"
          style={{ backgroundColor: accentColor }}
        />
      )}

      {eclipseWatermark && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-4 opacity-[0.04] transition-opacity duration-300 ease-syzygy group-hover:opacity-[0.08]"
          style={{ color: accentColor ?? "#F5F2EB" }}
        >
          <LunarCrescent className="h-24 w-24" />
        </span>
      )}

      <div className="relative z-10">{children}</div>
    </Tag>
  );
}
