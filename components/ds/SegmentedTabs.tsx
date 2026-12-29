"use client";

import { motion } from "framer-motion";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  index?: string;
  count?: number;
}

interface ArchitecturalTabsProps<T extends string> {
  tabs: readonly TabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId: string;
  accentColor?: string;
  className?: string;
}

/**
 * Architectural horizontal tab switcher with a precision sliding 2px vermilion
 * register bar (no pill bubbles, no sparkle icons, no nested boxes).
 */
export function ArchitecturalTabs<T extends string>({
  tabs,
  activeId,
  onChange,
  layoutId,
  accentColor = "#DB1A1C",
  className = "",
}: ArchitecturalTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex items-center gap-6 border-b border-[var(--rm-rule)] ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-2 pb-3 pt-1 font-display text-xs font-medium tracking-[-0.01em] transition-colors duration-200 md:text-[13px] ${
              isActive
                ? "text-rm-ink"
                : "text-rm-ink-muted hover:text-rm-ink-secondary"
            }`}
          >
            {tab.index && (
              <span
                className="font-mono text-[10px] tracking-[0.1em]"
                style={{ color: isActive ? accentColor : undefined }}
              >
                {tab.index}
              </span>
            )}
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span className="font-mono text-[10px] text-rm-ink-muted">
                {tab.count}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px]"
                style={{ backgroundColor: accentColor }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface OrbitalSwitcherItem {
  id: string;
  name: string;
  color: string;
}

interface OrbitalProductSwitcherProps {
  items: readonly OrbitalSwitcherItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  layoutId?: string;
  className?: string;
}

/**
 * Horizontal celestial rail switcher used in the 3D Horizon Observatory Dock
 * and HUD header to glide seamlessly between orbiting products.
 */
export function OrbitalProductSwitcher({
  items,
  activeId,
  onSelect,
  layoutId = "orbital-rail-indicator",
  className = "",
}: OrbitalProductSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Orbiting products"
      className={`flex items-center gap-1 overflow-x-auto hide-scrollbar-mobile ${className}`}
    >
      {items.map((item, i) => {
        const isActive = item.id === activeId;
        const numeral = String(i + 1).padStart(2, "0");

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(item.id)}
            className={`group relative flex shrink-0 items-center gap-2 rounded-[2px] px-3 py-1.5 text-left transition-colors duration-200 ${
              isActive
                ? "text-rm-ink"
                : "text-rm-ink-muted hover:text-rm-ink"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[2px] bg-rm-surface-raised border border-[var(--rm-rule-strong)]"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
            <span
              className="relative z-10 h-2.5 w-[2px] shrink-0 transition-opacity duration-200"
              style={{
                backgroundColor: item.color,
                opacity: isActive ? 1 : 0.45,
              }}
            />
            <span className="relative z-10 font-mono text-[10px] tracking-[0.08em] text-rm-ink-muted">
              {numeral}
            </span>
            <span className="relative z-10 font-display text-xs font-semibold tracking-[-0.01em] whitespace-nowrap">
              {item.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
