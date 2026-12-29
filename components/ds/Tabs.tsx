"use client";

import { motion } from "framer-motion";
import { TRANSITION_MICRO } from "./motion";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
}

/**
 * Unboxed editorial text tabs with a 1.5px lacquer-crimson active indicator.
 * Zero pill-in-pill containers, zero decorative tab icons.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  layoutId = "rm-tab-indicator",
  className = "",
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex items-center gap-6 border-b border-line ${className}`}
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
            className={`rm-focus relative pb-2.5 text-[13px] font-medium transition-colors duration-160 ease-optical ${
              active ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
            }`}
          >
            {item.label}
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={TRANSITION_MICRO}
                className="absolute left-0 right-0 -bottom-px h-[1.5px] bg-crimson"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
