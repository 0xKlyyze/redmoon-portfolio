"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export interface SwitcherOption<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
}

export interface OccultationSwitcherProps<T extends string = string> {
  options: readonly SwitcherOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Linear-grade segmented switcher with lunar occultation hover preview and a
 * crisp active pill accented by a minimal bottom-right vermilion crescent tick.
 */
export function OccultationSwitcher<T extends string = string>({
  options,
  value,
  onChange,
  layoutId,
  size = "md",
  fullWidth = false,
  className = "",
  ariaLabel = "View switcher",
}: OccultationSwitcherProps<T>) {
  const padClass = size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-[13px]";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 rounded-[9px] border border-white/[0.08] bg-ground p-1 ${fullWidth ? "w-full" : ""} ${className}`.trim()}
    >
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.id)}
            className={`relative flex items-center justify-center gap-1.5 rounded-[6px] font-medium tracking-[-0.01em] transition-colors duration-200 ${padClass} ${
              fullWidth ? "flex-1" : ""
            } ${
              isActive
                ? "text-ink-primary"
                : "rm-occult-item text-ink-secondary hover:text-ink-primary"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
                className="absolute inset-0 overflow-hidden rounded-[6px] bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/[0.09]"
              >
                {/* Bottom-right lunar occultation notch */}
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5"
                >
                  <path d="M13.5 4.5A9 9 0 0 1 4.5 13.5" stroke="#E4191C" strokeWidth="1.5" />
                </svg>
              </motion.span>
            )}
            {option.icon && <span className="relative z-10 flex items-center">{option.icon}</span>}
            <span className="relative z-10 whitespace-nowrap">{option.label}</span>
            {option.shortcut && (
              <kbd className="relative z-10 ml-0.5 hidden h-[16px] min-w-[16px] items-center justify-center rounded-[3px] border border-white/[0.1] bg-black/40 px-1 font-mono text-[9.5px] leading-none text-ink-tertiary sm:inline-flex">
                {option.shortcut}
              </kbd>
            )}
          </button>
        );
      })}
    </div>
  );
}
