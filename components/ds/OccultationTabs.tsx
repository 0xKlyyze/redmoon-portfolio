"use client";

import type { ReactNode } from "react";

export interface SwitcherOption<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  meta?: string;
}

export interface OccultationSwitcherProps<T extends string = string> {
  options: readonly SwitcherOption<T>[];
  value: T | null;
  onChange: (id: T) => void;
  ariaLabel: string;
  variant?: "segmented" | "dock";
  fullWidth?: boolean;
  className?: string;
}

/**
 * Interactive tab & product switcher with bottom-right lunar occultation hover
 * and crisp optical-white eclipsed active state. Zero pulsing dots or glow halos.
 */
export function OccultationSwitcher<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = "segmented",
  fullWidth = false,
  className = "",
}: OccultationSwitcherProps<T>) {
  const containerStyle =
    variant === "dock"
      ? "inline-flex items-center gap-1 p-1 rounded-[4px] bg-obsidian/95 border border-white/[0.12]"
      : `inline-flex items-center gap-1 p-1 rounded-[4px] bg-void border border-white/[0.10] ${
          fullWidth ? "w-full" : ""
        }`;

  return (
    <div role="tablist" aria-label={ariaLabel} className={`${containerStyle} ${className}`}>
      {options.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-active={isActive ? "true" : "false"}
            onClick={() => onChange(opt.id)}
            className={`rm-occult-tab inline-flex items-center justify-center gap-2 font-display text-xs font-medium tracking-[-0.01em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-1 ${
              fullWidth ? "flex-1" : ""
            } ${
              variant === "dock" ? "px-3 py-1.5" : "px-3.5 py-2"
            } ${
              isActive
                ? "text-ink-inverse font-semibold"
                : "text-ink-secondary hover:text-white"
            }`}
          >
            {opt.icon && <span className="shrink-0">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.meta && (
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                  isActive ? "text-ink-inverse/65" : "text-ink-muted"
                }`}
              >
                {opt.meta}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
