"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export interface SwitchOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedSwitchProps<T extends string> {
  options: readonly SwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Expressive high-contrast architectural switcher: crisp solid Lunar Chalk plate
 * gliding across a matte Obsidian rail with spring physics (zero translucent pills).
 */
export function SegmentedSwitch<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  fullWidth = false,
  className = "",
}: SegmentedSwitchProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 rounded-[4px] bg-obsidian border border-[var(--rm-rule)] max-w-full ${
        fullWidth ? "w-full" : ""
      } ${className}`}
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
            className={`relative ${
              fullWidth ? "flex-1 min-w-0" : ""
            } inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-[3px] text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-ink ${
              isActive ? "text-obsidian" : "text-chalk-muted hover:text-chalk"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[3px] bg-chalk"
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
                aria-hidden="true"
              />
            )}
            {option.icon && <span className="relative z-10 flex items-center">{option.icon}</span>}
            <span className="relative z-10 whitespace-nowrap">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
